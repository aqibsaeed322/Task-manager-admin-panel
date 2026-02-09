import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Plus, Search, MoreHorizontal, Edit, Trash2, Calendar } from "lucide-react";

interface ScheduleItem {
  id: string;
  location: string;
  employee: string;
  date: string;
  startTime: string;
  endTime: string;
  status: "scheduled" | "completed" | "canceled";
  plannedTask?: string;
  reminder?: "none" | "30m" | "1h" | "1d";
}

const SCHEDULING_STORAGE_KEY = "schedules";

const seedSchedules: ScheduleItem[] = [
  {
    id: "SCH-001",
    location: "Building A - Corporate Office",
    employee: "John Doe",
    date: "2026-02-03",
    startTime: "09:00",
    endTime: "17:00",
    status: "scheduled",
    plannedTask: "HVAC filter replacement",
    reminder: "1h",
  },
  {
    id: "SCH-002",
    location: "Warehouse C",
    employee: "Emily Brown",
    date: "2026-02-03",
    startTime: "10:00",
    endTime: "18:00",
    status: "scheduled",
    plannedTask: "Inspection - safety equipment",
    reminder: "30m",
  },
];

const statusClasses = {
  scheduled: "bg-info/10 text-info",
  completed: "bg-success/10 text-success",
  canceled: "bg-destructive/10 text-destructive",
};

export default function Scheduling() {
  const [searchQuery, setSearchQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<ScheduleItem | null>(null);

  const [schedules, setSchedules] = useState<ScheduleItem[]>(() => {
    const saved = localStorage.getItem(SCHEDULING_STORAGE_KEY);
    if (!saved) return seedSchedules;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as ScheduleItem[];
    } catch {
      // ignore
    }
    return seedSchedules;
  });

  const [formData, setFormData] = useState({
    location: "",
    employee: "",
    date: "",
    startTime: "",
    endTime: "",
    status: "scheduled" as ScheduleItem["status"],
    plannedTask: "",
    reminder: "none" as NonNullable<ScheduleItem["reminder"]>,
  });

  const [editFormData, setEditFormData] = useState({
    location: "",
    employee: "",
    date: "",
    startTime: "",
    endTime: "",
    status: "scheduled" as ScheduleItem["status"],
    plannedTask: "",
    reminder: "none" as NonNullable<ScheduleItem["reminder"]>,
  });

  useEffect(() => {
    localStorage.setItem(SCHEDULING_STORAGE_KEY, JSON.stringify(schedules));
  }, [schedules]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return schedules;
    return schedules.filter((s) => {
      return (
        s.location.toLowerCase().includes(q) ||
        s.employee.toLowerCase().includes(q) ||
        s.date.toLowerCase().includes(q)
      );
    });
  }, [schedules, searchQuery]);

  const addSchedule = () => {
    if (!formData.location || !formData.employee || !formData.date) return;
    const next: ScheduleItem = {
      id: `SCH-${Date.now().toString().slice(-6)}`,
      location: formData.location,
      employee: formData.employee,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      status: formData.status,
      plannedTask: formData.plannedTask || "",
      reminder: formData.reminder,
    };
    setSchedules((prev) => [next, ...prev]);
    setAddOpen(false);
    setFormData({
      location: "",
      employee: "",
      date: "",
      startTime: "",
      endTime: "",
      status: "scheduled",
      plannedTask: "",
      reminder: "none",
    });
  };

  const onEdit = (s: ScheduleItem) => {
    setSelected(s);
    setEditFormData({
      location: s.location,
      employee: s.employee,
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      status: s.status,
      plannedTask: s.plannedTask || "",
      reminder: s.reminder || "none",
    });
    setEditOpen(true);
  };

  const saveEdit = () => {
    if (!selected) return;
    if (!editFormData.location || !editFormData.employee || !editFormData.date) return;
    setSchedules((prev) =>
      prev.map((s) =>
        s.id !== selected.id
          ? s
          : {
              ...s,
              location: editFormData.location,
              employee: editFormData.employee,
              date: editFormData.date,
              startTime: editFormData.startTime,
              endTime: editFormData.endTime,
              status: editFormData.status,
              plannedTask: editFormData.plannedTask || "",
              reminder: editFormData.reminder,
            }
      )
    );
    setEditOpen(false);
    setSelected(null);
  };

  const onDelete = (s: ScheduleItem) => {
    setSelected(s);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (!selected) return;
    setSchedules((prev) => prev.filter((s) => s.id !== selected.id));
    setDeleteOpen(false);
    setSelected(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Location Scheduling</h1>
            <p className="text-muted-foreground mt-1">Create daily/weekly schedules and assign shifts.</p>
          </div>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Schedule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Schedule</DialogTitle>
                <DialogDescription>Create a new shift schedule</DialogDescription>
              </DialogHeader>
              <form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Location *</label>
                    <input
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="Building A - Corporate Office"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Employee *</label>
                    <input
                      value={formData.employee}
                      onChange={(e) => setFormData({ ...formData, employee: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Date *</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Start Time</label>
                    <input
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">End Time</label>
                    <input
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as ScheduleItem["status"] })}
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Completed</option>
                      <option value="canceled">Canceled</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Planned Task (per location)</label>
                    <input
                      value={formData.plannedTask}
                      onChange={(e) => setFormData({ ...formData, plannedTask: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="e.g., Deep cleaning"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Reminder</label>
                    <select
                      value={formData.reminder}
                      onChange={(e) =>
                        setFormData({ ...formData, reminder: e.target.value as NonNullable<ScheduleItem["reminder"]> })
                      }
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="none">None</option>
                      <option value="30m">30 minutes</option>
                      <option value="1h">1 hour</option>
                      <option value="1d">1 day</option>
                    </select>
                  </div>
                </div>
              </form>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={addSchedule} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="shadow-soft">
          <CardContent className="pt-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search schedules..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Schedules ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shift</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Planned Task</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((s) => (
                    <TableRow key={s.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{s.date}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{s.id}</p>
                      </TableCell>
                      <TableCell className="font-medium">{s.location}</TableCell>
                      <TableCell>{s.employee}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {s.startTime && s.endTime ? `${s.startTime} - ${s.endTime}` : "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="min-w-[10rem]">
                          <p className="truncate">{s.plannedTask || "—"}</p>
                          {s.reminder && s.reminder !== "none" ? (
                            <p className="text-xs text-muted-foreground">Reminder: {s.reminder}</p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusClasses[s.status]} variant="secondary">
                          {s.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEdit(s)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDelete(s)} className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Schedule</DialogTitle>
            <DialogDescription>Update schedule information and save changes</DialogDescription>
          </DialogHeader>
          {selected && (
            <form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Location *</label>
                  <input
                    value={editFormData.location}
                    onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Employee *</label>
                  <input
                    value={editFormData.employee}
                    onChange={(e) => setEditFormData({ ...editFormData, employee: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Date *</label>
                  <input
                    type="date"
                    value={editFormData.date}
                    onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time</label>
                  <input
                    type="time"
                    value={editFormData.startTime}
                    onChange={(e) => setEditFormData({ ...editFormData, startTime: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Time</label>
                  <input
                    type="time"
                    value={editFormData.endTime}
                    onChange={(e) => setEditFormData({ ...editFormData, endTime: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, status: e.target.value as ScheduleItem["status"] })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="canceled">Canceled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Planned Task (per location)</label>
                  <input
                    value={editFormData.plannedTask}
                    onChange={(e) => setEditFormData({ ...editFormData, plannedTask: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Reminder</label>
                  <select
                    value={editFormData.reminder}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, reminder: e.target.value as NonNullable<ScheduleItem["reminder"]> })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="none">None</option>
                    <option value="30m">30 minutes</option>
                    <option value="1h">1 hour</option>
                    <option value="1d">1 day</option>
                  </select>
                </div>
              </div>
            </form>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveEdit} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Remove Schedule</DialogTitle>
            <DialogDescription>This schedule entry will be removed.</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p className="font-medium">{selected.location}</p>
              <p className="text-muted-foreground">{selected.employee} • {selected.date}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
