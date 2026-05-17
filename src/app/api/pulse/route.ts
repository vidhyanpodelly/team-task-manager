import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { differenceInDays, isAfter, isBefore, addDays } from "date-fns";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const userId = session.user?.id;
  const isAdmin = session.user.role === "ADMIN";

  const projects = await prisma.project.findMany({
    where: isAdmin ? {} : {
      members: { some: { userId } }
    },
    include: {
      tasks: {
        include: {
          assignee: { select: { id: true, name: true } }
        }
      },
      members: {
        include: {
          user: { select: { id: true, name: true } }
        }
      }
    }
  });

  const now = new Date();
  const nextWeek = addDays(now, 7);

  const pulseData = projects.map(project => {
    const tasks = project.tasks;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === "DONE").length;
    const overdueTasks = tasks.filter(t => t.status !== "DONE" && t.dueDate && isBefore(new Date(t.dueDate), now)).length;
    const blockedTasks = tasks.filter(t => t.status === "BLOCKED").length;
    const upcomingTasks = tasks.filter(t => t.dueDate && isAfter(new Date(t.dueDate), now) && isBefore(new Date(t.dueDate), nextWeek)).length;

    // Health Score calculation
    let healthScore = 100;
    if (totalTasks > 0) {
      const completionWeight = (completedTasks / totalTasks) * 40; // Max 40 points for completion
      const overduePenalty = (overdueTasks / totalTasks) * 50; // Max 50 points penalty
      const blockedPenalty = (blockedTasks / totalTasks) * 20; // Max 20 points penalty
      
      healthScore = Math.max(0, Math.min(100, Math.round(completionWeight + (60 - overduePenalty - blockedPenalty))));
    }

    // Workload Balance
    const workload: any = {};
    project.members.forEach(m => {
      workload[m.user.id] = {
        name: m.user.name,
        count: tasks.filter(t => t.assigneeId === m.user.id && t.status !== "DONE").length
      };
    });

    // Insights
    let insight = "Project is on track.";
    if (overdueTasks > 0) insight = `${overdueTasks} tasks are overdue. Attention needed!`;
    else if (blockedTasks > 0) insight = "Some tasks are blocked. Check for dependencies.";
    else if (totalTasks > 0 && completedTasks === totalTasks) insight = "Project completed! Great job.";
    else if (upcomingTasks > 3) insight = "Busy week ahead with many upcoming deadlines.";

    return {
      id: project.id,
      name: project.name,
      healthScore,
      totalTasks,
      completedTasks,
      overdueTasks,
      blockedTasks,
      upcomingTasks: tasks.filter(t => t.dueDate && isAfter(new Date(t.dueDate), now) && isBefore(new Date(t.dueDate), nextWeek)),
      workload: Object.values(workload),
      insight
    };
  });

  return NextResponse.json(pulseData);
}
