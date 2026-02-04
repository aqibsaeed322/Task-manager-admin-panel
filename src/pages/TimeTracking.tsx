import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Clock, MapPin } from "lucide-react";

interface TimeEntry {
  id: string;
  employee: string;
  initials: string;
  clockIn: string;
  clockOut: string | null;
  location: string;
  totalHours: string;
  status: "clocked-in" | "clocked-out" | "on-break";
}

const timeEntries: TimeEntry[] = [
  {
    id: "1",
    employee: "John Doe",
    initials: "JD",
    clockIn: "8:30 AM",
    clockOut: null,
    location: "Building A",
    totalHours: "4h 30m",
    status: "clocked-in",
  },
  {
    id: "2",
    employee: "Sarah Miller",
    initials: "SM",
    clockIn: "9:00 AM",
    clockOut: null,
    location: "Building B",
    totalHours: "4h 00m",
    status: "clocked-in",
  },
  {
    id: "3",
    employee: "Mike Johnson",
    initials: "MJ",
    clockIn: "7:45 AM",
    clockOut: null,
    location: "Warehouse C",
    totalHours: "5h 15m",
    status: "on-break",
  },
  {
    id: "4",
    employee: "Emily Brown",
    initials: "EB",
    clockIn: "6:00 AM",
    clockOut: "2:30 PM",
    location: "Outdoor Areas",
    totalHours: "8h 30m",
    status: "clocked-out",
  },
  {
    id: "5",
    employee: "Alex Wilson",
    initials: "AW",
    clockIn: "10:00 PM",
    clockOut: null,
    location: "Main Gate",
    totalHours: "3h 00m",
    status: "clocked-in",
  },
];

const statusClasses = {
  "clocked-in": "bg-success/10 text-success",
  "clocked-out": "bg-muted text-muted-foreground",
  "on-break": "bg-warning/10 text-warning",
};

const TimeTracking = () => {
  const clockedIn = timeEntries.filter((e) => e.status === "clocked-in").length;
  const onBreak = timeEntries.filter((e) => e.status === "on-break").length;
  const clockedOut = timeEntries.filter((e) => e.status === "clocked-out").length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold">Time Tracking</h1>
          <p className="text-muted-foreground mt-1">
            Monitor employee clock-in/out and work hours.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Clocked In</p>
                  <p className="text-2xl font-bold">{clockedIn}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">On Break</p>
                  <p className="text-2xl font-bold">{onBreak}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Clocked Out</p>
                  <p className="text-2xl font-bold">{clockedOut}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Time Entries */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Today's Time Entries</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {timeEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {entry.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{entry.employee}</h4>
                    <Badge className={statusClasses[entry.status]} variant="secondary">
                      {entry.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {entry.location}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm">
                    <span className="text-muted-foreground">In: </span>
                    <span className="font-medium">{entry.clockIn}</span>
                  </div>
                  {entry.clockOut && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Out: </span>
                      <span className="font-medium">{entry.clockOut}</span>
                    </div>
                  )}
                  <p className="text-lg font-bold text-accent mt-1">{entry.totalHours}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default TimeTracking;
