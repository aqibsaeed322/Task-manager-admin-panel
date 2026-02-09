import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

interface TimeEntry {
  id: string;
  employee: string;
  initials: string;
  location: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  status: "clocked-in" | "clocked-out" | "on-break";
}

type EmployeeProfile = {
  name: string;
  role?: string;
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

const statusClasses = {
  "clocked-in": "bg-success/10 text-success",
  "clocked-out": "bg-muted text-muted-foreground",
  "on-break": "bg-warning/10 text-warning",
};

const statusLabels = {
  "clocked-in": "Active",
  "clocked-out": "Offline",
  "on-break": "On Break",
};

export function ActiveEmployees() {
  const timeEntries = safeReadArray<TimeEntry>("taskflow_time_entries")
    .filter((e) => e.status === "clocked-in" || e.status === "on-break")
    .slice(0, 6);

  const employees = safeReadArray<EmployeeProfile>("employees");
  const roleByName = new Map(employees.map((e) => [e.name, e.role || ""])) ;

  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Active Employees</CardTitle>
        <a href="/time-tracking" className="text-sm text-accent hover:underline">
          View all
        </a>
      </CardHeader>
      <CardContent className="space-y-3">
        {timeEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active employees found.</p>
        ) : timeEntries.map((employee) => (
          <div
            key={employee.id}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors"
          >
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {employee.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{employee.employee}</p>
              <p className="text-xs text-muted-foreground truncate">{roleByName.get(employee.employee) || "—"}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge className={statusClasses[employee.status]} variant="secondary">
                {statusLabels[employee.status]}
              </Badge>
              {employee.clockIn && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {employee.clockIn}
                </span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
