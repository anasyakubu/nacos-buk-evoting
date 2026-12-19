/**
 * NACOSIECO — Independent Electoral Committee.
 *
 * EDIT THIS FILE with the real committee for the current session.
 * The names below are placeholders so the layout can be reviewed.
 * `photo` is optional: drop an image in src/assets/committee/ and import it,
 * or use a hosted URL. Without a photo, initials are shown.
 */
export interface CommitteeMember {
  name: string;
  role: string;
  department: string;
  level?: string;
  /** One sentence on what this person is responsible for during the election. */
  duty: string;
  photo?: string;
}

export const COMMITTEE_SESSION = '2025/2026 session';

export const COMMITTEE: CommitteeMember[] = [
  {
    name: 'Abdullahi Musa',
    role: 'Chairman',
    department: 'Computer Science',
    level: '400 Level',
    duty: 'Leads the committee and announces final results.',
  },
  {
    name: 'Fatima Sani Bello',
    role: 'Vice Chairperson',
    department: 'Software Engineering',
    level: '400 Level',
    duty: 'Oversees candidate screening and appeals.',
  },
  {
    name: 'Ibrahim Yusuf',
    role: 'Secretary',
    department: 'Information Technology',
    level: '300 Level',
    duty: 'Keeps the election timetable, minutes and notices.',
  },
  {
    name: 'Aisha Lawan',
    role: 'Returning Officer',
    department: 'Cyber Security',
    level: '400 Level',
    duty: 'Certifies the tally for every position before it is published.',
  },
  {
    name: 'Usman Garba',
    role: 'Technical Lead',
    department: 'Computer Science',
    level: '300 Level',
    duty: 'Runs this platform and the voter register import.',
  },
  {
    name: 'Maryam Abubakar',
    role: 'Publicity Secretary',
    department: 'Information Technology',
    level: '300 Level',
    duty: 'Publishes notices and answers voter questions.',
  },
  {
    name: 'Sadiq Aminu',
    role: 'Screening Officer',
    department: 'Software Engineering',
    level: '300 Level',
    duty: 'Verifies candidate eligibility and documents.',
  },
  {
    name: 'Hauwa Idris',
    role: 'Welfare & Logistics',
    department: 'Cyber Security',
    level: '200 Level',
    duty: 'Coordinates help desks for students voting on campus.',
  },
];

export const CONTACT = {
  email: 'nacosieco@buk.edu.ng',
  office: 'Faculty of Computing, New Campus, Bayero University Kano',
};
