import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const projectSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  const projects = await prisma.project.findMany({
    where: isAdmin ? {} : {
      members: { some: { userId } }
    },
    include: {
      _count: {
        select: { tasks: true, members: true }
      }
    },
    orderBy: { updatedAt: "desc" }
  });

  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { name, description } = projectSchema.parse(body);

    const project = await prisma.project.create({
      data: {
        name,
        description,
        members: {
          create: { userId: session.user.id }
        }
      }
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Error creating project" }, { status: 400 });
  }
}
