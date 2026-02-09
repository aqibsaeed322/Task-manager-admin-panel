import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Clock, MapPin, MoreHorizontal, Plus, Search } from "lucide-react";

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

const TIME_STORAGE_KEY = "taskflow_time_entries";

const seedEntries: TimeEntry[] = [
  {
    id: "1",
    employee: "John Doe",
    initials: "JD",
    location: "Building A",
    date: "2026-02-09",
    clockIn: "08:30",
    clockOut: null,
    status: "clocked-in",
  },
  {
    id: "2",
    employee: "Sarah Miller",
    initials: "SM",
    location: "Building B",
    date: "2026-02-09",
    clockIn: "09:00",
    clockOut: null,
    status: "clocked-in",
  },
  {
    id: "3",
    employee: "Mike Johnson",
    initials: "MJ",
    location: "Warehouse C",
    date: "2026-02-09",
    clockIn: "07:45",
    clockOut: null,
    status: "on-break",
  },
  {
    id: "4",
    employee: "Emily Brown",
    initials: "EB",
    location: "Outdoor Areas",
    date: "2026-02-09",
    clockIn: "06:00",
    clockOut: "14:30",
    status: "clocked-out",
  },
  {
    id: "5",
    employee: "Alex Wilson",
    initials: "AW",
    location: "Main Gate",
    date: "2026-02-08",
    clockIn: "22:00",
    clockOut: null,
    status: "clocked-in",
  },
];

const statusClasses = {
  "clocked-in": "bg-success/10 text-success",
  "clocked-out": "bg-muted text-muted-foreground",
  "on-break": "bg-warning/10 text-warning",
};

const statusLabels = {
  "clocked-in": "Clocked In",
  "clocked-out": "Clocked Out",
  "on-break": "On Break",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")
    .slice(0, 2);
}

function parseMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map((x) => Number(x));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

function formatDuration(totalMinutes: number) {
  const minutes = Math.max(0, Math.floor(totalMinutes));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}

function calcEntryMinutes(entry: TimeEntry) {
  const inMin = parseMinutes(entry.clockIn);
  if (inMin === null) return 0;
  const outMin = entry.clockOut ? parseMinutes(entry.clockOut) : null;
  if (outMin === null) return 0;
  const diff = outMin - inMin;
  return diff > 0 ? diff : 0;
}

const TimeTracking = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TimeEntry["status"]>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const [entries, setEntries] = useState<TimeEntry[]>(() => {
    const saved = localStorage.getItem(TIME_STORAGE_KEY);
    if (!saved) return seedEntries;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as TimeEntry[];
    } catch {
      // ignore
    }
    return seedEntries;
  });

  const [formData, setFormData] = useState({
    employee: "",
    location: "",
    date: new Date().toISOString().split("T")[0],
    clockIn: "",
    clockOut: "",
    status: "clocked-in" as TimeEntry["status"],
  });

  useEffect(() => {
    localStorage.setItem(TIME_STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries
      .filter((e) => {
        if (!q) return true;
        return (
          e.employee.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q)
        );
      })
      .filter((e) => (statusFilter === "all" ? true : e.status === statusFilter))
      .filter((e) => {
        if (fromDate && e.date < fromDate) return false;
        if (toDate && e.date > toDate) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        if (a.clockIn !== b.clockIn) return a.clockIn < b.clockIn ? 1 : -1;
        return a.id < b.id ? 1 : -1;
      });
  }, [entries, fromDate, searchQuery, statusFilter, toDate]);

  const summary = useMemo(() => {
    const clockedIn = filtered.filter((e) => e.status === "clocked-in").length;
    const onBreak = filtered.filter((e) => e.status === "on-break").length;
    const clockedOut = filtered.filter((e) => e.status === "clocked-out").length;
    const totalMinutes = filtered.reduce((acc, e) => acc + calcEntryMinutes(e), 0);
    return {
      clockedIn,
      onBreak,
      clockedOut,
      totalMinutes,
    };
  }, [filtered]);

  const reports = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const e of filtered) {
      const mins = calcEntryMinutes(e);
      byDay.set(e.date, (byDay.get(e.date) ?? 0) + mins);
    }
    const daily = Array.from(byDay.entries())
      .map(([date, minutes]) => ({ date, minutes }))
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    const weeklyTotalMinutes = daily.reduce((acc, d) => acc + d.minutes, 0);
    return {
      daily,
      weeklyTotalMinutes,
    };
  }, [filtered]);

  const addEntry = () => {
    if (!formData.employee || !formData.location || !formData.date || !formData.clockIn) return;

    const entry: TimeEntry = {
      id: `TIME-${Date.now().toString().slice(-6)}`,
      employee: formData.employee,
      initials: getInitials(formData.employee),
      location: formData.location,
      date: formData.date,
      clockIn: formData.clockIn,
      clockOut: formData.clockOut || null,
      status: formData.clockOut ? "clocked-out" : formData.status,
    };

    setEntries((prev) => [entry, ...prev]);
    setAddOpen(false);
    setFormData({
      employee: "",
      location: "",
      date: new Date().toISOString().split("T")[0],
      clockIn: "",
      clockOut: "",
      status: "clocked-in",
    });
  };

  const clockOutNow = (id: string) => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, "0");
    const mm = now.getMinutes().toString().padStart(2, "0");
    const out = `${hh}:${mm}`;

    setEntries((prev) =>
      prev.map((e) =>
        e.id !== id
          ? e
          : {
              ...e,
              clockOut: out,
              status: "clocked-out",
            }
      )
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Time Tracking</h1>
            <p className="text-muted-foreground mt-1">Monitor employee clock-in/out and work hours.</p>
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Entry
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Time Entry</DialogTitle>
                <DialogDescription>Create a clock-in/out entry for an employee</DialogDescription>
              </DialogHeader>

              <form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Employee *</label>
                    <Input
                      value={formData.employee}
                      onChange={(e) => setFormData({ ...formData, employee: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Location *</label>
                    <Input
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Building A"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Date *</label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Clock In *</label>
                    <Input
                      type="time"
                      value={formData.clockIn}
                      onChange={(e) => setFormData({ ...formData, clockIn: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Clock Out</label>
                    <Input
                      type="time"
                      value={formData.clockOut}
                      onChange={(e) => setFormData({ ...formData, clockOut: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value as TimeEntry["status"] })
                      }
                      className="w-full rounded-md border px-3 py-2"
                      disabled={Boolean(formData.clockOut)}
                    >
                      <option value="clocked-in">Clocked In</option>
                      <option value="on-break">On Break</option>
                      <option value="clocked-out">Clocked Out</option>
                    </select>
                  </div>
                </div>
              </form>

              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={addEntry} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Save
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Daily / Weekly Reports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-md border p-3">
              <p className="text-sm text-muted-foreground">Weekly Total (filtered)</p>
              <p className="text-2xl font-bold text-accent">{formatDuration(reports.weeklyTotalMinutes)}</p>
            </div>
            <div className="space-y-2">
              {reports.daily.length === 0 ? (
                <p className="text-sm text-muted-foreground">No daily totals for selected filters.</p>
              ) : (
                reports.daily.slice(0, 7).map((d) => (
                  <div key={d.date} className="flex items-center justify-between rounded-md border p-3">
                    <p className="text-sm font-medium">{d.date}</p>
                    <p className="text-sm text-muted-foreground">{formatDuration(d.minutes)}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search employee, location, ID..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">From</label>
                  <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">To</label>
                  <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                  className="w-full rounded-md border px-3 py-2"
                >
                  <option value="all">All</option>
                  <option value="clocked-in">Clocked In</option>
                  <option value="on-break">On Break</option>
                  <option value="clocked-out">Clocked Out</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Clocked In</p>
                  <p className="text-2xl font-bold">{summary.clockedIn}</p>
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
                  <p className="text-2xl font-bold">{summary.onBreak}</p>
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
                  <p className="text-2xl font-bold">{summary.clockedOut}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Hours</p>
                  <p className="text-2xl font-bold">{formatDuration(summary.totalMinutes)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Time Entries */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Time Entries ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filtered.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {entry.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium">{entry.employee}</h4>
                        <Badge className={statusClasses[entry.status]} variant="secondary">
                          {statusLabels[entry.status]}
                        </Badge>
                        <Badge variant="secondary" className="bg-muted text-muted-foreground">
                          {entry.date}
                        </Badge>
                        <Badge variant="secondary" className="bg-muted text-muted-foreground">
                          {entry.id}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {entry.location}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {entry.status !== "clocked-out" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full sm:w-auto"
                          onClick={() => clockOutNow(entry.id)}
                        >
                          Clock Out
                        </Button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="shrink-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setEntries((prev) => prev.filter((e) => e.id !== entry.id));
                            }}
                            className="text-destructive"
                          >
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
                <div className="text-left sm:text-right w-full sm:w-auto">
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
                  <p className="text-lg font-bold text-accent mt-1">
                    {entry.clockOut ? formatDuration(calcEntryMinutes(entry)) : "—"}
                  </p>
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
