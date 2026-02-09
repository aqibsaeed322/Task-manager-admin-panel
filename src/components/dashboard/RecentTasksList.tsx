import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Clock, MapPin } from "lucide-react";

interface Task {
  id: string;
  title: string;
  location: string;
  assignee: string;
  assigneeInitials: string;
  priority: "high" | "medium" | "low";
  dueTime: string;
  status: "pending" | "in-progress" | "completed" | "overdue";
}

function safeReadArray<T>(key: string): T[] {
  const saved = localStorage.getItem(key);
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved) as unknown;
    if (Array.isArray(parsed)) return parsed as T[];
  } catch {
    // ignore
  }
  return [];
}

const priorityClasses = {
  high: "priority-high",
  medium: "priority-medium",
  low: "priority-low",
};

const statusClasses = {
  pending: "bg-muted text-muted-foreground",
  "in-progress": "bg-info/10 text-info",
  completed: "bg-success/10 text-success",
  overdue: "bg-destructive/10 text-destructive",
};

export function RecentTasksList() {
  const recentTasks = safeReadArray<Task>("tasks")
    .slice(0, 6)
    .map((t) => ({
      ...t,
      dueTime: t.dueTime || "—",
      assigneeInitials: t.assigneeInitials || "—",
    }));

  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Recent Tasks</CardTitle>
        <a href="/tasks" className="text-sm text-accent hover:underline">
          View all
        </a>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentTasks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tasks found.</p>
        ) : recentTasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
          >
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-accent/10 text-accent text-sm">
                {task.assigneeInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-sm truncate">{task.title}</h4>
                <Badge className={priorityClasses[task.priority]} variant="secondary">
                  {task.priority}
                </Badge>
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {task.location}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {task.dueTime}
                </span>
              </div>
            </div>
            <Badge className={statusClasses[task.status]} variant="secondary">
              {task.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
