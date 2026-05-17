import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { status, assigneeId, priority, title, description, dueDate } = body;

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    const isAdmin = session.user.role === "ADMIN";
    const isAssignee = task.assigneeId === session.user.id;

    if (!isAdmin && !isAssignee) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // Only Admin can change anything other than status
    const updateData: any = { status };
    if (isAdmin) {
      if (assigneeId !== undefined) updateData.assigneeId = assigneeId;
      if (priority !== undefined) updateData.priority = priority;
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("PATCH TASK ERROR:", error);
    return NextResponse.json({ message: "Error updating task" }, { status: 400 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    await prisma.task.delete({
      where: { id },
    });
    return NextResponse.json({ message: "Task deleted" });
  } catch (error) {
    return NextResponse.json({ message: "Error deleting task" }, { status: 400 });
  }
}
