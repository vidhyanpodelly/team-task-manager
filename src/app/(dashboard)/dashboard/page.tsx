import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  BarChart3,
  CheckCircle2,
  Calendar
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id;
  const isAdmin = session?.user?.role === "ADMIN";

  // Fetch stats based on role
  const stats = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const taskFilter = isAdmin ? {} : { assigneeId: userId };
    
    const [totalTasks, completedTasks, pendingTasks, overdueTasks] = await Promise.all([
      tx.task.count({ where: taskFilter }),
      tx.task.count({ where: { ...taskFilter, status: "DONE" } }),
      tx.task.count({ where: { ...taskFilter, status: { not: "DONE" } } }),
      tx.task.count({ 
        where: { 
          ...taskFilter, 
          status: { not: "DONE" },
          dueDate: { lt: new Date() }
        } 
      }),
    ]);

    const activeProjectsCount = await tx.project.count({
      where: isAdmin ? { status: "ACTIVE" } : {
        status: "ACTIVE",
        members: { some: { userId } }
      }
    });

    return { totalTasks, completedTasks, pendingTasks, overdueTasks, activeProjectsCount };
  });

  const completionRate = stats.totalTasks > 0 
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100) 
    : 0;

  const statCards = [
    {
      title: "Total Tasks",
      value: stats.totalTasks,
      icon: CheckSquare,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Completed",
      value: stats.completedTasks,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: "Pending",
      value: stats.pendingTasks,
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-100",
    },
    {
      title: "Overdue",
      value: stats.overdueTasks,
      icon: AlertCircle,
      color: "text-red-600",
      bg: "bg-red-100",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Welcome back, {session?.user?.name}. Here's what's happening today.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`${stat.bg} ${stat.color} p-2 rounded-full`}>
                <stat.icon size={16} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
             <div className="text-center space-y-4">
                <div className="relative h-40 w-40 mx-auto">
                   <svg className="h-full w-full" viewBox="0 0 100 100">
                      <circle
                        className="text-muted stroke-current"
                        strokeWidth="10"
                        fill="transparent"
                        r="40"
                        cx="50"
                        cy="50"
                      />
                      <circle
                        className="text-primary stroke-current"
                        strokeWidth="10"
                        strokeDasharray={251.2}
                        strokeDashoffset={251.2 - (251.2 * completionRate) / 100}
                        strokeLinecap="round"
                        fill="transparent"
                        r="40"
                        cx="50"
                        cy="50"
                      />
                   </svg>
                   <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-3xl font-bold">{completionRate}%</span>
                   </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium">Task Completion Rate</p>
             </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Active Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center h-[260px] space-y-4">
               <div className="bg-primary/10 p-6 rounded-full">
                  <BarChart3 className="h-12 w-12 text-primary" />
               </div>
               <div className="text-center">
                  <div className="text-4xl font-bold">{stats.activeProjectsCount}</div>
                  <p className="text-sm text-muted-foreground">Ongoing projects</p>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
