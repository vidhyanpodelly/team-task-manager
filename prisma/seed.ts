const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear existing data
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  // Create Users
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  const member1 = await prisma.user.create({
    data: {
      name: "John Doe",
      email: "john@example.com",
      password: hashedPassword,
      role: "MEMBER",
    },
  });

  const member2 = await prisma.user.create({
    data: {
      name: "Jane Smith",
      email: "jane@example.com",
      password: hashedPassword,
      role: "MEMBER",
    },
  });

  // Create Projects
  const project1 = await prisma.project.create({
    data: {
      name: "Website Redesign",
      description: "Overhaul the company website with a modern look.",
      status: "ACTIVE",
      members: {
        create: [
          { userId: admin.id },
          { userId: member1.id },
          { userId: member2.id },
        ],
      },
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: "Mobile App Development",
      description: "Build a cross-platform mobile app for task tracking.",
      status: "PLANNING",
      members: {
        create: [
          { userId: admin.id },
          { userId: member1.id },
        ],
      },
    },
  });

  // Create Tasks for Project 1
  await prisma.task.createMany({
    data: [
      {
        title: "Design Homepage Mockups",
        description: "Create high-fidelity mockups for the new homepage.",
        status: "DONE",
        priority: "HIGH",
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        projectId: project1.id,
        assigneeId: member1.id,
      },
      {
        title: "Implement Navigation Menu",
        description: "Build the responsive navigation menu.",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        projectId: project1.id,
        assigneeId: member2.id,
      },
      {
        title: "Setup Deployment Pipeline",
        description: "Configure CI/CD for the project.",
        status: "TODO",
        priority: "URGENT",
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // tomorrow
        projectId: project1.id,
        assigneeId: admin.id,
      },
      {
        title: "Fix Mobile Responsive Issues",
        description: "Tasks is blocked by design issues.",
        status: "BLOCKED",
        priority: "HIGH",
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // yesterday (overdue)
        projectId: project1.id,
        assigneeId: member1.id,
      },
    ],
  });

  // Create Tasks for Project 2
  await prisma.task.createMany({
    data: [
      {
        title: "Database Schema Design",
        description: "Define the initial database schema.",
        status: "IN_REVIEW",
        priority: "HIGH",
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        projectId: project2.id,
        assigneeId: member1.id,
      },
      {
        title: "Setup Auth Flow",
        description: "Implement login and signup.",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        projectId: project2.id,
        assigneeId: member1.id,
      },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
