"use client";

import { useEffect, useState } from "react";
import { 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Users,
  TrendingUp,
  AlertTriangle
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";

interface PulseProject {
  id: string;
  name: string;
  healthScore: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  blockedTasks: number;
  upcomingTasks: any[];
  workload: { name: string, count: number }[];
  insight: string;
}

export default function ProjectPulsePage() {
  const [pulseData, setPulseData] = useState<PulseProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("");

  useEffect(() => {
    fetchPulse();
  }, []);

  const fetchPulse = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/pulse");
      if (res.ok) {
        const data = await res.json();
        setPulseData(data);
        if (data.length > 0) setActiveTab(data[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch pulse data");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
       <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-pulse flex flex-col items-center gap-4">
             <Activity className="h-12 w-12 text-muted animate-spin" />
             <p className="text-muted-foreground">Calculating project health...</p>
          </div>
       </div>
    );
  }

  if (pulseData.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center p-12 text-center">
        <Activity className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold">No project data available</h3>
        <p className="text-muted-foreground">
          Create projects and tasks to see your Project Pulse.
        </p>
      </Card>
    );
  }

  const activeProject = pulseData.find(p => p.id === activeTab) || pulseData[0];

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getHealthBg = (score: number) => {
    if (score >= 80) return "bg-green-100";
    if (score >= 50) return "bg-yellow-100";
    return "bg-red-100";
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Project Pulse</h2>
        <p className="text-muted-foreground">
          Real-time health metrics and workload insights.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-muted/50 p-1 flex-wrap h-auto">
          {pulseData.map(project => (
            <TabsTrigger key={project.id} value={project.id} className="rounded-md">
              {project.name}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="space-y-8 animate-in fade-in duration-500">
          {/* Health Section */}
          <div className="grid gap-6 md:grid-cols-3">
             <Card className="md:col-span-1">
                <CardHeader>
                   <CardTitle className="text-sm font-medium">Health Score</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-6">
                   <div className={`h-32 w-32 rounded-full border-8 ${activeProject.healthScore >= 80 ? 'border-green-500' : activeProject.healthScore >= 50 ? 'border-yellow-500' : 'border-red-500'} flex items-center justify-center mb-4`}>
                      <span className="text-4xl font-bold">{activeProject.healthScore}%</span>
                   </div>
                   <Badge className={`${getHealthBg(activeProject.healthScore)} ${getHealthColor(activeProject.healthScore)} border-none shadow-none px-4 py-1 text-base`}>
                      {activeProject.healthScore >= 80 ? 'Healthy' : activeProject.healthScore >= 50 ? 'At Risk' : 'Critical'}
                   </Badge>
                </CardContent>
             </Card>

             <Card className="md:col-span-2">
                <CardHeader>
                   <CardTitle className="text-sm font-medium">Pulse Insights</CardTitle>
                   <CardDescription>Automated project status summary</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                   <div className="bg-slate-50 border rounded-lg p-6 flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-full text-primary">
                         <TrendingUp size={24} />
                      </div>
                      <div className="space-y-1">
                         <h4 className="font-semibold text-lg">Current Status</h4>
                         <p className="text-muted-foreground">{activeProject.insight}</p>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Completion</span>
                            <span className="font-medium">{Math.round((activeProject.completedTasks / (activeProject.totalTasks || 1)) * 100)}%</span>
                         </div>
                         <Progress value={(activeProject.completedTasks / (activeProject.totalTasks || 1)) * 100} className="h-2" />
                      </div>
                      <div className="space-y-2">
                         <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Risk Level</span>
                            <span className="font-medium">{activeProject.overdueTasks > 0 ? "High" : "Low"}</span>
                         </div>
                         <Progress value={activeProject.overdueTasks > 0 ? 80 : 20} className={`h-2 ${activeProject.overdueTasks > 0 ? 'bg-red-100' : 'bg-green-100'}`} />
                      </div>
                   </div>
                </CardContent>
             </Card>
          </div>

          {/* Detailed Stats */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
             <Card>
                <CardHeader className="pb-2">
                   <CardTitle className="text-xs font-medium text-muted-foreground">OVERDUE TASKS</CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-red-500" />
                      <span className="text-2xl font-bold">{activeProject.overdueTasks}</span>
                   </div>
                </CardContent>
             </Card>
             <Card>
                <CardHeader className="pb-2">
                   <CardTitle className="text-xs font-medium text-muted-foreground">BLOCKED TASKS</CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                      <span className="text-2xl font-bold">{activeProject.blockedTasks}</span>
                   </div>
                </CardContent>
             </Card>
             <Card>
                <CardHeader className="pb-2">
                   <CardTitle className="text-xs font-medium text-muted-foreground">UPCOMING (7D)</CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-blue-500" />
                      <span className="text-2xl font-bold">{activeProject.upcomingTasks.length}</span>
                   </div>
                </CardContent>
             </Card>
             <Card>
                <CardHeader className="pb-2">
                   <CardTitle className="text-xs font-medium text-muted-foreground">TEAM WORKLOAD</CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      <span className="text-2xl font-bold">{activeProject.workload.length}</span>
                      <span className="text-xs text-muted-foreground">Members</span>
                   </div>
                </CardContent>
             </Card>
          </div>

          {/* Workload and Upcoming */}
          <div className="grid gap-6 md:grid-cols-2">
             <Card>
                <CardHeader>
                   <CardTitle>Workload Distribution</CardTitle>
                   <CardDescription>Active tasks per member</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                   {activeProject.workload.map((member, i) => (
                      <div key={i} className="space-y-1">
                         <div className="flex justify-between text-sm">
                            <span>{member.name}</span>
                            <span className="font-medium">{member.count} tasks</span>
                         </div>
                         <Progress 
                            value={(member.count / Math.max(...activeProject.workload.map(m => m.count), 1)) * 100} 
                            className="h-2" 
                         />
                      </div>
                   ))}
                   {activeProject.workload.length === 0 && (
                      <p className="text-center py-6 text-muted-foreground text-sm">No members assigned to this project.</p>
                   )}
                </CardContent>
             </Card>

             <Card>
                <CardHeader>
                   <CardTitle>Upcoming Deadlines</CardTitle>
                   <CardDescription>Tasks due in the next 7 days</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="space-y-4">
                      {activeProject.upcomingTasks.map((task, i) => (
                         <div key={i} className="flex items-center justify-between p-3 rounded-lg border bg-slate-50">
                            <div className="space-y-1">
                               <p className="text-sm font-medium">{task.title}</p>
                               <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock size={12} />
                                  {new Date(task.dueDate).toLocaleDateString()}
                               </p>
                            </div>
                            <Badge variant="outline" className="bg-white">{task.status}</Badge>
                         </div>
                      ))}
                      {activeProject.upcomingTasks.length === 0 && (
                         <p className="text-center py-6 text-muted-foreground text-sm">No upcoming deadlines.</p>
                      )}
                   </div>
                </CardContent>
             </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
