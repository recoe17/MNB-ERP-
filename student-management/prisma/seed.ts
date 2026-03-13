import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SHONA_NAME_UPDATES: Array<{ from: { firstName: string; lastName: string }; to: { firstName: string; lastName: string; email: string } }> = [
  { from: { firstName: "Liam", lastName: "Williams" }, to: { firstName: "Tinashe", lastName: "Mapfumo", email: "tinashe.mapfumo@students.mnb.ac.zw" } },
  { from: { firstName: "Emma", lastName: "Johnson" }, to: { firstName: "Rumbidzai", lastName: "Mapfumo", email: "rumbidzai.mapfumo@students.mnb.ac.zw" } },
  { from: { firstName: "John", lastName: "Bhuru" }, to: { firstName: "Tinashe", lastName: "Mapfumo", email: "tinashe.mapfumo@students.mnb.ac.zw" } },
  { from: { firstName: "Jane", lastName: "Bhuru" }, to: { firstName: "Rumbidzai", lastName: "Mapfumo", email: "rumbidzai.mapfumo@students.mnb.ac.zw" } },
];

async function main() {
  // Update any existing students with old placeholder names to Shona names
  try {
    for (const { from, to } of SHONA_NAME_UPDATES) {
      const updated = await prisma.student.updateMany({
        where: { firstName: from.firstName, lastName: from.lastName },
        data: { firstName: to.firstName, lastName: to.lastName, email: to.email },
      });
      if (updated.count > 0) {
        console.log(`Updated ${updated.count} student(s) from ${from.firstName} ${from.lastName} to ${to.firstName} ${to.lastName}`);
      }
    }
  } catch {
    // Ignore if Student model not yet available
  }

  const existingClasses = await prisma.schoolClass.count();
  if (existingClasses > 0) {
    console.log("Database already seeded, skipping full seed.");
    return;
  }

  const [campus1, campus2] = await Promise.all([
    prisma.campus.create({ data: { name: "MNB Campus 1" } }),
    prisma.campus.create({ data: { name: "MNB Campus 2" } }),
  ]);

  const [c1, c2, c3] = await Promise.all([
    prisma.schoolClass.create({ data: { name: "Form 1A", form: "1", stream: "A", capacity: 35, campusId: campus1.id } }),
    prisma.schoolClass.create({ data: { name: "Form 1B", form: "1", stream: "B", capacity: 35, campusId: campus1.id } }),
    prisma.schoolClass.create({ data: { name: "Form 2A", form: "2", stream: "A", capacity: 35, campusId: campus2.id } }),
  ]);

  await Promise.all([
    prisma.subject.create({ data: { name: "Mathematics", code: "MATH" } }),
    prisma.subject.create({ data: { name: "English", code: "ENG" } }),
    prisma.subject.create({ data: { name: "Science", code: "SCI" } }),
  ]);

  await prisma.feeStructure.create({
    data: { classId: c1.id, term: "Term 1 2024", amount: 500, dueDate: new Date("2024-02-01") },
  });

  const [s1, s2] = await Promise.all([
    prisma.student.create({
      data: {
        studentId: "STU-2024-001",
        firstName: "Tinashe",
        lastName: "Mapfumo",
        email: "tinashe.mapfumo@students.mnb.ac.zw",
        dateOfBirth: new Date("2003-05-15"),
        gradeLevel: "Senior",
        major: "Computer Science",
        status: "Active",
        classId: c1.id,
      },
    }),
    prisma.student.create({
      data: {
        studentId: "STU-2024-002",
        firstName: "Rumbidzai",
        lastName: "Mapfumo",
        email: "rumbidzai.mapfumo@students.mnb.ac.zw",
        dateOfBirth: new Date("2004-08-22"),
        gradeLevel: "Junior",
        major: "Business",
        status: "Active",
        classId: c1.id,
      },
    }),
  ]);

  await prisma.payment.create({
    data: {
      studentId: s1.id,
      amount: 500,
      date: new Date("2024-01-15"),
      method: "mobile_money",
      receiptNo: "RCP-001",
      term: "Term 1 2024",
    },
  });

  const math = await prisma.subject.findUnique({ where: { code: "MATH" } });
  if (math) {
    await prisma.mark.createMany({
      data: [
        { studentId: s1.id, subjectId: math.id, type: "exam", mark: 85, maxMark: 100, term: "Term 1 2024", date: new Date("2024-03-01") },
        { studentId: s2.id, subjectId: math.id, type: "exam", mark: 72, maxMark: 100, term: "Term 1 2024", date: new Date("2024-03-01") },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
