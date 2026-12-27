import { PrismaClient } from "@prisma/client";

const Role = {
  ADMIN: "ADMIN",
  DEPARTMENT_PUBLISHER: "DEPARTMENT_PUBLISHER",
  CLUB_OFFICER: "CLUB_OFFICER",
  VIEWER: "VIEWER",
} as const;
const NoticeCategory = {
  TIMETABLE: "TIMETABLE",
  EXAM_SCHEDULE: "EXAM_SCHEDULE",
  CLUB_EVENT: "CLUB_EVENT",
} as const;

const prisma = new PrismaClient();

async function main() {
  // ---- Departments ----
  const csDept = await prisma.department.upsert({
    where: { code: "CSC" },
    update: {},
    create: { name: "Computer Science", code: "CSC" },
  });
  await prisma.department.upsert({
    where: { code: "MTH" },
    update: {},
    create: { name: "Mathematics", code: "MTH" },
  });

  // ---- Clubs ----
  const techClub = await prisma.club.upsert({
    where: { name: "Tech Hub" },
    update: {},
    create: {
      name: "Tech Hub",
      description: "Student technology and innovation club",
    },
  });
  const litClub = await prisma.club.upsert({
    where: { name: "Literary Society" },
    update: {},
    create: {
      name: "Literary Society",
      description: "Campus reading and debate society",
    },
  });

  // ---- Users (passwordHash is a placeholder; real hashing happens at registration) ----
  await prisma.user.upsert({
    where: { email: "admin@nwukano.edu.ng" },
    update: {},
    create: {
      name: "System Administrator",
      email: "admin@nwukano.edu.ng",
      passwordHash: "$2b$10$placeholder.hash.for.seed.only",
      role: Role.ADMIN,
    },
  });
  const publisher = await prisma.user.upsert({
    where: { email: "hod.csc@nwukano.edu.ng" },
    update: {},
    create: {
      name: "HOD Computer Science",
      email: "hod.csc@nwukano.edu.ng",
      passwordHash: "$2b$10$placeholder.hash.for.seed.only",
      role: Role.DEPARTMENT_PUBLISHER,
      departmentId: csDept.id,
    },
  });
  const clubOfficer = await prisma.user.upsert({
    where: { email: "president.techhub@nwukano.edu.ng" },
    update: {},
    create: {
      name: "Tech Hub President",
      email: "president.techhub@nwukano.edu.ng",
      passwordHash: "$2b$10$placeholder.hash.for.seed.only",
      role: Role.CLUB_OFFICER,
      clubId: techClub.id,
    },
  });
  await prisma.user.upsert({
    where: { email: "student1@nwukano.edu.ng" },
    update: {},
    create: {
      name: "First Year Student",
      email: "student1@nwukano.edu.ng",
      passwordHash: "$2b$10$placeholder.hash.for.seed.only",
      role: Role.VIEWER,
      departmentId: csDept.id,
    },
  });

  // ---- Notices ----
  const now = new Date();
  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const past = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  await prisma.notice.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: "Second Semester Timetable Released",
      body: "The second semester timetable for all Computer Science levels is now available. Please check the notice board for details.",
      category: NoticeCategory.TIMETABLE,
      startDate: now,
      expiryDate: future,
      archived: false,
      publisherId: publisher.id,
      departmentId: csDept.id,
    },
  });

  await prisma.notice.upsert({
    where: { id: 2 },
    update: {},
    create: {
      title: "Mid-Semester Exam Schedule",
      body: "Mid-semester examinations commence on Monday, 15th June 2026. All candidates are advised to arrive 30 minutes before the scheduled time.",
      category: NoticeCategory.EXAM_SCHEDULE,
      startDate: now,
      expiryDate: future,
      archived: false,
      publisherId: publisher.id,
      departmentId: csDept.id,
    },
  });

  await prisma.notice.upsert({
    where: { id: 3 },
    update: {},
    create: {
      title: "Tech Hub Hackathon 2026",
      body: "Join us for the annual Tech Hub Hackathon. Prizes worth N100,000 up for grabs. Register by 30th June.",
      category: NoticeCategory.CLUB_EVENT,
      startDate: now,
      expiryDate: future,
      archived: false,
      publisherId: clubOfficer.id,
      clubId: techClub.id,
    },
  });

  // Archived notice (expired)
  await prisma.notice.upsert({
    where: { id: 4 },
    update: {},
    create: {
      title: "Orientation Week 2025",
      body: "Orientation week for new students has concluded. Thank you for participating.",
      category: NoticeCategory.CLUB_EVENT,
      startDate: past,
      expiryDate: past,
      archived: true,
      publisherId: clubOfficer.id,
      clubId: litClub.id,
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

