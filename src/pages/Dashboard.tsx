import { useMemo } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentTasksList } from "@/components/dashboard/RecentTasksList";
import { ActiveEmployees } from "@/components/dashboard/ActiveEmployees";
import { TaskCharts } from "@/components/dashboard/TaskCharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CheckSquare, AlertTriangle, Clock } from "lucide-react";

type Employee = {
  id: string;
};

type Task = {
  id: string;
  status: "pending" | "in-progress" | "completed" | "overdue";
};

type TimeEntry = {
  id: string;
  status: "clocked-in" | "clocked-out" | "on-break";
};

type ScheduleItem = {
  id: string;
  location: string;
  employee: string;
  date: string;
  startTime: string;
  endTime: string;
  status: "scheduled" | "completed" | "canceled";
};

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

const Dashboard = () => {
  const employees = safeReadArray<Employee>("employees");
  const tasks = safeReadArray<Task>("tasks");
  const timeEntries = safeReadArray<TimeEntry>("taskflow_time_entries");
  const schedules = safeReadArray<ScheduleItem>("schedules");

  const metrics = useMemo(() => {
    const totalEmployees = employees.length;
    const activeTasks = tasks.filter((t) => t.status === "pending" || t.status === "in-progress").length;
    const overdueTasks = tasks.filter((t) => t.status === "overdue").length;
    const clockedInEmployees = timeEntries.filter((e) => e.status === "clocked-in" || e.status === "on-break").length;

    const upcomingSchedules = schedules
      .filter((s) => s.status === "scheduled")
      .slice()
      .sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        const aStart = a.startTime || "00:00";
        const bStart = b.startTime || "00:00";
        if (aStart !== bStart) return aStart < bStart ? -1 : 1;
        return a.id < b.id ? -1 : 1;
      })
      .slice(0, 5);

    return {
      totalEmployees,
      activeTasks,
      overdueTasks,
      clockedInEmployees,
      upcomingSchedules,
    };
  }, [employees.length, schedules, tasks, timeEntries]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's an overview of your system.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Employees"
            value={metrics.totalEmployees}
            changeType="positive"
            icon={Users}
            variant="primary"
          />
          <StatCard
            title="Active Tasks"
            value={metrics.activeTasks}
            changeType="neutral"
            icon={CheckSquare}
            variant="success"
          />
          <StatCard
            title="Overdue Tasks"
            value={metrics.overdueTasks}
            changeType="positive"
            icon={AlertTriangle}
            variant="danger"
          />
          <StatCard
            title="Clocked In"
            value={metrics.clockedInEmployees}
            changeType="neutral"
            icon={Clock}
            variant="warning"
          />
        </div>

        {/* Charts Section */}
        <TaskCharts />

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentTasksList />
          <ActiveEmployees />
        </div>

        <Card className="shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Upcoming Schedules</CardTitle>
            <a href="/scheduling" className="text-sm text-accent hover:underline">
              View all
            </a>
          </CardHeader>
          <CardContent>
            {metrics.upcomingSchedules.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming schedules found.</p>
            ) : (
              <div className="space-y-3">
                {metrics.upcomingSchedules.map((s) => (
                  <div key={s.id} className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-md border p-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{s.location}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {s.employee} • {s.date} • {s.startTime && s.endTime ? `${s.startTime}-${s.endTime}` : "—"}
                      </p>
                    </div>
                    <Badge variant="secondary">{s.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
