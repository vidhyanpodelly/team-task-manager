"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { 
  Plus, 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  Filter,
  Search,
  ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "react-hot-toast";

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  projectId: string;
  project: { name: string };
  assignee: { name: string | null } | null;
}

const statusColors: any = {
  TODO: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  IN_REVIEW: "bg-purple-100 text-purple-700",
  DONE: "bg-green-100 text-green-700",
  BLOCKED: "bg-red-100 text-red-700",
};

const priorityColors: any = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default function TasksPage() {
  const { data: session } = useSession();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<{id: string, name: string}[]>([]);
  const [users, setUsers] = useState<{id: string, name: string | null}[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    status: "TODO",
    projectId: "",
    assigneeId: "",
    dueDate: "",
  });

  const isAdmin = (session?.user as any)?.role === "ADMIN";

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/tasks");
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (error) {
      console.error("Failed to fetch tasks");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    const res = await fetch("/api/projects");
    if (res.ok) setProjects(await res.json());
  }, []);

  const fetchUsers = useCallback(async () => {
    const res = await fetch("/api/users");
    if (res.ok) setUsers(await res.json());
  }, []);

  useEffect(() => {
    fetchTasks();
    if (isAdmin) {
      fetchProjects();
      fetchUsers();
    }
  }, [isAdmin, fetchTasks, fetchProjects, fetchUsers]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const loadingToast = toast.loading("Creating task...");
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      });

      if (res.ok) {
        toast.success("Task created successfully", { id: loadingToast });
        setIsDialogOpen(false);
        setNewTask({
          title: "",
          description: "",
          priority: "MEDIUM",
          status: "TODO",
          projectId: "",
          assigneeId: "",
          dueDate: "",
        });
        fetchTasks();
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to create task", { id: loadingToast });
      }
    } catch (error) {
      toast.error("An error occurred", { id: loadingToast });
      console.error("Failed to create task");
    }
  };

  const handleUpdateStatus = async (taskId: string, status: string) => {
    const loadingToast = toast.loading("Updating status...");
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        toast.success("Status updated", { id: loadingToast });
        fetchTasks();
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to update status", { id: loadingToast });
      }
    } catch (error) {
      toast.error("An error occurred", { id: loadingToast });
      console.error("Failed to update status");
    }
  };

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.project.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Tasks</h2>
          <p className="text-muted-foreground">
            Manage your personal and team tasks.
          </p>
        </div>
        {isAdmin && (
           <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
             <DialogTrigger asChild>
               <Button className="gap-2">
                 <Plus size={18} />
                 New Task
               </Button>
             </DialogTrigger>
             <DialogContent className="max-w-md">
                <form onSubmit={handleCreateTask}>
                  <DialogHeader>
                    <DialogTitle>Create New Task</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title</Label>
                      <Input 
                        id="title" 
                        required 
                        value={newTask.title}
                        onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="project">Project</Label>
                        <select 
                          id="project" 
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          required
                          value={newTask.projectId}
                          onChange={(e) => setNewTask({...newTask, projectId: e.target.value})}
                        >
                          <option value="">Select Project</option>
                          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="assignee">Assignee</Label>
                        <select 
                          id="assignee" 
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          value={newTask.assigneeId}
                          onChange={(e) => setNewTask({...newTask, assigneeId: e.target.value})}
                        >
                          <option value="">Unassigned</option>
                          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="priority">Priority</Label>
                        <select 
                          id="priority" 
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          value={newTask.priority}
                          onChange={(e) => setNewTask({...newTask, priority: e.target.value as any})}
                        >
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                          <option value="URGENT">Urgent</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dueDate">Due Date</Label>
                        <Input 
                          id="dueDate" 
                          type="date"
                          value={newTask.dueDate}
                          onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                    <Button type="submit">Create Task</Button>
                  </DialogFooter>
                </form>
             </DialogContent>
           </Dialog>
        )}
      </div>

      <Card>
        <CardHeader>
           <div className="flex items-center justify-between">
              <CardTitle>Task List</CardTitle>
              <div className="relative w-full max-w-sm">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                 <Input 
                    placeholder="Search tasks..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                 />
              </div>
           </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="space-y-2">
                {[1, 2, 3, 4, 5].map(i => (
                   <div key={i} className="h-12 w-full bg-muted animate-pulse rounded" />
                ))}
             </div>
          ) : filteredTasks.length === 0 ? (
             <div className="text-center py-12 text-muted-foreground">
                No tasks found.
             </div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px]">Task</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="font-medium">{task.title}</TableCell>
                      <TableCell>{task.project.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="font-normal">
                             {task.assignee?.name || "Unassigned"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${priorityColors[task.priority]} font-normal shadow-none border-none`}>
                          {task.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs">
                           <Clock size={14} className="text-muted-foreground" />
                           {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No date"}
                        </div>
                      </TableCell>
                      <TableCell>
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                               <Button variant="ghost" size="sm" className={`h-8 gap-1 ${statusColors[task.status]} border-none shadow-none`}>
                                  {task.status.replace("_", " ")}
                                  <ChevronDown size={14} />
                               </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                               <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                               <DropdownMenuSeparator />
                               {["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "BLOCKED"].map(s => (
                                  <DropdownMenuItem key={s} onClick={() => handleUpdateStatus(task.id, s)}>
                                     {s.replace("_", " ")}
                                  </DropdownMenuItem>
                               ))}
                            </DropdownMenuContent>
                         </DropdownMenu>
                      </TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="sm">Details</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
