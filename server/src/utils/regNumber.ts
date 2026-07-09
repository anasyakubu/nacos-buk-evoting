import { FACULTY_DEPARTMENTS, REG_NUMBER_REGEX } from '../config/constants';

/** Uppercase, trim, collapse whitespace. Canonical form used for storage + lookup. */
export function normalizeRegNumber(input: string): string {
  return String(input || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

export function isValidRegNumberFormat(reg: string): boolean {
  return REG_NUMBER_REGEX.test(normalizeRegNumber(reg));
}

/** Extract the department code segment, e.g. CST/22/IFT/00785 -> "IFT". */
export function extractDeptCode(reg: string): string | null {
  const parts = normalizeRegNumber(reg).split('/');
  if (parts.length < 4) return null;
  return parts[2] || null;
}

/** Map a reg number to a canonical Faculty of Computing department name, if recognized. */
export function departmentFromReg(reg: string): string | null {
  const code = extractDeptCode(reg);
  if (!code) return null;
  const match = FACULTY_DEPARTMENTS.find((d) => (d.codes as readonly string[]).includes(code));
  return match ? match.name : null;
}

/** A reg number belongs to the faculty if its department code is a known faculty code. */
export function isFacultyRegNumber(reg: string): boolean {
  return departmentFromReg(reg) !== null;
}

export function normalizeEmail(email: string): string {
  return String(email || '')
    .trim()
    .toLowerCase();
}
