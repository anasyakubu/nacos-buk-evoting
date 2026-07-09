import { parse } from 'csv-parse/sync';
import { Types } from 'mongoose';
import { Student, StudentDoc } from '../models/Student';
import { ImportHistory, ImportRowError } from '../models/ImportHistory';
import { FACULTY_NAME } from '../config/constants';
import {
  departmentFromReg,
  isValidRegNumberFormat,
  normalizeEmail,
  normalizeRegNumber,
} from '../utils/regNumber';
import { ApiError } from '../utils/ApiError';

export interface ColumnMapping {
  fullName?: string;
  email?: string;
  registrationNumber?: string;
  department?: string;
  level?: string;
  phone?: string;
}

// Header aliases -> canonical field. Matched case-insensitively, ignoring spaces.
const HEADER_ALIASES: Record<keyof ColumnMapping, string[]> = {
  fullName: ['fullname', 'name', 'studentname'],
  email: ['email', 'emailaddress', 'mail'],
  registrationNumber: ['registrationnumber', 'regnumber', 'regno', 'matricnumber', 'registration'],
  department: ['department', 'dept', 'programme', 'program'],
  level: ['level', 'yearofstudy', 'year'],
  phone: ['phonenumber', 'phone', 'mobile', 'telephone'],
};

const canon = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function resolveMapping(headers: string[], provided?: ColumnMapping): ColumnMapping {
  const mapping: ColumnMapping = { ...provided };
  const canonHeaders = headers.map((h) => ({ raw: h, key: canon(h) }));

  (Object.keys(HEADER_ALIASES) as (keyof ColumnMapping)[]).forEach((field) => {
    if (mapping[field]) return; // respect admin-provided mapping
    const aliases = HEADER_ALIASES[field];
    const found = canonHeaders.find((h) => aliases.includes(h.key));
    if (found) mapping[field] = found.raw;
  });

  return mapping;
}

export interface ParsedPreview {
  headers: string[];
  mapping: ColumnMapping;
  sampleRows: Record<string, string>[];
  totalRows: number;
}

export function parseCsvBuffer(buffer: Buffer): Record<string, string>[] {
  try {
    return parse(buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
      bom: true,
    }) as Record<string, string>[];
  } catch (err) {
    throw ApiError.badRequest('Could not parse CSV file. Ensure it is a valid CSV.');
  }
}

export function buildPreview(buffer: Buffer, provided?: ColumnMapping): ParsedPreview {
  const rows = parseCsvBuffer(buffer);
  const headers = rows.length ? Object.keys(rows[0]) : [];
  const mapping = resolveMapping(headers, provided);
  return {
    headers,
    mapping,
    sampleRows: rows.slice(0, 10),
    totalRows: rows.length,
  };
}

export interface ImportOutcome {
  historyId: string;
  totalRows: number;
  inserted: number;
  updated: number;
  skipped: number;
  invalid: number;
  errors: ImportRowError[];
}

interface ImportOptions {
  activateImmediately: boolean;
  updateExisting: boolean; // update dept/level/email on already-imported reg numbers
}

/**
 * Validates and imports student records. A row is imported only when its
 * registration number is well-formed AND maps to a Faculty of Computing
 * department code. Non-faculty or malformed rows are rejected with a reason.
 */
export async function importStudents(
  buffer: Buffer,
  importedBy: string,
  fileName: string | undefined,
  provided: ColumnMapping | undefined,
  options: ImportOptions,
): Promise<ImportOutcome> {
  const rows = parseCsvBuffer(buffer);
  const headers = rows.length ? Object.keys(rows[0]) : [];
  const mapping = resolveMapping(headers, provided);

  if (!mapping.registrationNumber) {
    throw ApiError.badRequest(
      'Could not find a registration number column. Provide a column mapping.',
    );
  }

  const batchId = new Types.ObjectId();
  const errors: ImportRowError[] = [];
  const seenInFile = new Set<string>();

  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let invalid = 0;

  const get = (row: Record<string, string>, col?: string) =>
    col && row[col] !== undefined ? String(row[col]).trim() : '';

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const rowNum = i + 2; // account for header line

    const rawReg = get(row, mapping.registrationNumber);
    const reg = normalizeRegNumber(rawReg);

    if (!reg) {
      invalid += 1;
      errors.push({ row: rowNum, reason: 'Missing registration number' });
      continue;
    }
    if (!isValidRegNumberFormat(reg)) {
      invalid += 1;
      errors.push({ row: rowNum, registrationNumber: reg, reason: 'Invalid registration number format' });
      continue;
    }

    const inferredDept = departmentFromReg(reg);
    if (!inferredDept) {
      invalid += 1;
      errors.push({
        row: rowNum,
        registrationNumber: reg,
        reason: 'Not a recognized Faculty of Computing department code',
      });
      continue;
    }

    if (seenInFile.has(reg)) {
      skipped += 1;
      errors.push({ row: rowNum, registrationNumber: reg, reason: 'Duplicate within file' });
      continue;
    }
    seenInFile.add(reg);

    const fullName = get(row, mapping.fullName) || 'Unknown Student';
    const email = normalizeEmail(get(row, mapping.email));
    // Prefer the CSV department when it matches a faculty department; else use inferred.
    const csvDept = get(row, mapping.department);
    const department = inferredDept || csvDept;
    const level = get(row, mapping.level);
    const phone = get(row, mapping.phone);

    const existing = await Student.findOne({ registrationNumber: reg });

    if (existing) {
      if (options.updateExisting) {
        existing.fullName = fullName || existing.fullName;
        if (email) existing.email = email;
        existing.department = department || existing.department;
        if (level) existing.level = level;
        if (phone) existing.phone = phone;
        existing.importBatchId = batchId;
        try {
          await existing.save();
          updated += 1;
        } catch (e) {
          invalid += 1;
          errors.push({ row: rowNum, registrationNumber: reg, reason: 'Update failed (possibly duplicate email)' });
        }
      } else {
        skipped += 1;
      }
      continue;
    }

    try {
      await Student.create({
        fullName,
        email: email || undefined,
        registrationNumber: reg,
        department,
        level: level || undefined,
        phone: phone || undefined,
        faculty: FACULTY_NAME,
        isEligible: options.activateImmediately,
        hasRegistered: false,
        importBatchId: batchId,
      });
      inserted += 1;
    } catch (e) {
      invalid += 1;
      errors.push({
        row: rowNum,
        registrationNumber: reg,
        reason: 'Could not insert (duplicate email or DB error)',
      });
    }
  }

  const history = await ImportHistory.create({
    _id: batchId,
    fileName,
    importedBy,
    totalRows: rows.length,
    inserted,
    updated,
    skipped,
    invalid,
    errors: errors.slice(0, 500), // cap stored errors
    activateImmediately: options.activateImmediately,
  });

  return {
    historyId: history.id,
    totalRows: rows.length,
    inserted,
    updated,
    skipped,
    invalid,
    errors,
  };
}

/**
 * Verifies a registration number for self-registration. Returns the matching
 * imported student when eligible, or throws a clear rejection.
 */
export async function verifyEligibility(
  registrationNumber: string,
  email?: string,
): Promise<{ student: StudentDoc }> {
  const reg = normalizeRegNumber(registrationNumber);

  if (!isValidRegNumberFormat(reg)) {
    throw ApiError.badRequest('Please enter a valid registration number (e.g. CST/22/IFT/00785)');
  }

  const student = await Student.findOne({ registrationNumber: reg });
  if (!student) {
    throw ApiError.forbidden('Your registration number is not eligible for this election.');
  }
  if (!student.isEligible) {
    throw ApiError.forbidden(
      'Your voter eligibility is currently inactive. Please contact NACOSIECO.',
    );
  }

  // If the imported record has an email on file, the supplied email must match it.
  if (email && student.email) {
    if (normalizeEmail(email) !== normalizeEmail(student.email)) {
      throw ApiError.badRequest(
        'The email provided does not match our records for this registration number.',
      );
    }
  }

  return { student };
}
