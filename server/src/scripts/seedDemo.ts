import fs from 'fs';
import path from 'path';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { Admin } from '../models/Admin';
import { Election } from '../models/Election';
import { Position } from '../models/Position';
import { Candidate } from '../models/Candidate';
import { Student } from '../models/Student';
import { importStudents } from '../services/student.service';
import { DEFAULT_POSITIONS, ELECTION_STATUS, CANDIDATE_STATUS, ROLES } from '../config/constants';
import { slugify } from '../utils/tokens';
import { logger } from '../utils/logger';

const SAMPLE_CSV = path.join(process.cwd(), 'data', 'students-sample.csv');

/**
 * Seeds a demonstrable election so the app works end-to-end after `npm run seed:admin`.
 * - Imports the sample faculty CSV (if present) so students can register/vote.
 * - Creates an ACTIVE election with default positions and a few approved candidates.
 */
async function seedDemo(): Promise<void> {
  await connectDatabase();

  const admin =
    (await Admin.findOne({ role: ROLES.SUPER_ADMIN })) ||
    (await Admin.create({
      username: 'nacosieco',
      password: 'nacosieco2026',
      role: ROLES.SUPER_ADMIN,
      isActive: true,
    }));

  // 1) Import students from the sample CSV, if available.
  if (fs.existsSync(SAMPLE_CSV)) {
    const buffer = fs.readFileSync(SAMPLE_CSV);
    const outcome = await importStudents(buffer, admin.id, 'students-sample.csv', undefined, {
      activateImmediately: true,
      updateExisting: true,
    });
    logger.info(
      `Sample import: inserted ${outcome.inserted}, updated ${outcome.updated}, invalid ${outcome.invalid}, skipped ${outcome.skipped}`,
    );
  } else {
    logger.warn('No sample CSV found at data/students-sample.csv — skipping student import.');
  }

  // 2) Create a demo election (active now).
  const title = 'NACOS BUK General Election 2026';
  const slug = slugify(title);
  let election = await Election.findOne({ slug });
  if (!election) {
    const now = new Date();
    election = await Election.create({
      title,
      slug,
      description:
        'Official general election for NACOS Bayero University Kano, Faculty of Computing. Elect your executive council for the 2026 session.',
      startDateTime: new Date(now.getTime() - 60 * 60 * 1000), // started an hour ago
      endDateTime: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // ends in a week
      status: ELECTION_STATUS.ACTIVE,
      liveResultsEnabled: false,
      finalResultsPublished: false,
      registrationEnabled: true,
      votingEnabled: true,
      requireCandidateApproval: true,
      instructions:
        'Select one candidate for each position. Review your ballot carefully before submitting. Your vote is final and anonymous.',
      eligibleDepartments: [],
      createdBy: admin.id,
    });
    logger.info(`Created demo election "${title}".`);
  }

  // 3) Positions.
  const existingPositions = await Position.countDocuments({ electionId: election._id });
  if (existingPositions === 0) {
    await Position.insertMany(
      DEFAULT_POSITIONS.map((t, i) => ({
        electionId: election!._id,
        title: t,
        displayOrder: i,
        maxCandidates: 10,
        maxVotesPerVoter: 1,
        isActive: true,
      })),
    );
    logger.info(`Seeded ${DEFAULT_POSITIONS.length} positions.`);
  }

  // 4) A few approved candidates for President and Vice President.
  const president = await Position.findOne({ electionId: election._id, title: 'President' });
  const vp = await Position.findOne({ electionId: election._id, title: 'Vice President' });

  const demoCandidates = [
    president && {
      electionId: election._id,
      positionId: president._id,
      fullName: 'Anas Yakubu',
      registrationNumber: 'CST/22/IFT/00785',
      department: 'Information Technology',
      level: 'Level 4',
      campaignSlogan: 'Service, Innovation, Progress',
      manifesto:
        'I will champion better learning resources, transparent association finances, and stronger industry partnerships for every computing student.',
      status: CANDIDATE_STATUS.APPROVED,
      displayOrder: 0,
    },
    president && {
      electionId: election._id,
      positionId: president._id,
      fullName: 'Abbas Abdullahi Iliyasu',
      registrationNumber: 'CST/22/CBS/00788',
      department: 'Cyber Security',
      level: 'Level 4',
      campaignSlogan: 'Secure the Future, Together',
      manifesto:
        'My focus is student welfare, practical skill development, and a NACOS that truly represents your voice.',
      status: CANDIDATE_STATUS.APPROVED,
      displayOrder: 1,
    },
    vp && {
      electionId: election._id,
      positionId: vp._id,
      fullName: 'Abdulhafeez Ibrahim Ahmad',
      registrationNumber: 'CST/22/SWE/00822',
      department: 'Software Engineering',
      level: 'Level 4',
      campaignSlogan: 'Build. Ship. Lead.',
      manifesto: 'I will support the President in delivering events, mentorship, and career programs.',
      status: CANDIDATE_STATUS.APPROVED,
      displayOrder: 0,
    },
  ].filter(Boolean) as Record<string, unknown>[];

  for (const c of demoCandidates) {
    const exists = await Candidate.findOne({
      electionId: c.electionId,
      positionId: c.positionId,
      registrationNumber: c.registrationNumber,
    });
    if (!exists) await Candidate.create(c);
  }
  logger.info('Demo candidates ensured.');

  const studentCount = await Student.countDocuments();
  logger.info(`Done. Total students in DB: ${studentCount}.`);
  logger.info('You can now register at /register using any imported registration number.');

  await disconnectDatabase();
}

seedDemo().catch((err) => {
  logger.error('Demo seed failed', err);
  process.exit(1);
});
