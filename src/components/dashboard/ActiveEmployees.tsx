import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

interface Employee {
  id: string;
  name: string;
  initials: string;
  role: string;
  status: "clocked-in" | "clocked-out" | "on-break";
  clockInTime?: string;
  location?: string;
}

const activeEmployees: Employee[] = [
  {
    id: "1",
    name: "John Doe",
    initials: "JD",
    role: "Maintenance Technician",
    status: "clocked-in",
    clockInTime: "8:30 AM",
    location: "Building A",
  },
  {
    id: "2",
    name: "Sarah Miller",
    initials: "SM",
    role: "Cleaning Supervisor",
    status: "clocked-in",
    clockInTime: "9:00 AM",
    location: "Building B",
  },
  {
    id: "3",
    name: "Mike Johnson",
    initials: "MJ",
    role: "Field Technician",
    status: "on-break",
    clockInTime: "7:45 AM",
    location: "Warehouse C",
  },
  {
    id: "4",
    name: "Emily Brown",
    initials: "EB",
    role: "Grounds Keeper",
    status: "clocked-in",
    clockInTime: "6:00 AM",
    location: "Outdoor Areas",
  },
  {
    id: "5",
    name: "Alex Wilson",
    initials: "AW",
    role: "Security Guard",
    status: "clocked-in",
    clockInTime: "10:00 PM",
    location: "Main Gate",
  },
];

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
  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Active Employees</CardTitle>
        <a href="/time-tracking" className="text-sm text-accent hover:underline">
          View all
        </a>
      </CardHeader>
      <CardContent className="space-y-3">
        {activeEmployees.map((employee) => (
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
              <p className="font-medium text-sm truncate">{employee.name}</p>
              <p className="text-xs text-muted-foreground truncate">{employee.role}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge className={statusClasses[employee.status]} variant="secondary">
                {statusLabels[employee.status]}
              </Badge>
              {employee.clockInTime && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {employee.clockInTime}
                </span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
