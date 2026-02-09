import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  MapPin,
  Clock,
  User,
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string;
  location: string;
  assignee: string;
  assigneeInitials: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "in-progress" | "completed" | "overdue";
  dueDate: string;
  dueTime: string;
  createdAt: string;
  attachmentFileName?: string;
  attachmentNote?: string;
}

const TASKS_STORAGE_KEY = "tasks";

const tasks: Task[] = [
  {
    id: "TSK-001",
    title: "HVAC Filter Replacement",
    description: "Replace all HVAC filters on floor 3",
    location: "Building A - Floor 3",
    assignee: "John Doe",
    assigneeInitials: "JD",
    priority: "high",
    status: "in-progress",
    dueDate: "2024-01-15",
    dueTime: "2:00 PM",
    createdAt: "2024-01-10",
  },
  {
    id: "TSK-002",
    title: "Office Deep Cleaning",
    description: "Complete deep cleaning of main hall and offices",
    location: "Building B - Main Hall",
    assignee: "Sarah Miller",
    assigneeInitials: "SM",
    priority: "medium",
    status: "pending",
    dueDate: "2024-01-15",
    dueTime: "4:00 PM",
    createdAt: "2024-01-12",
  },
  {
    id: "TSK-003",
    title: "Equipment Inspection",
    description: "Quarterly inspection of all warehouse equipment",
    location: "Warehouse C",
    assignee: "Mike Johnson",
    assigneeInitials: "MJ",
    priority: "low",
    status: "pending",
    dueDate: "2024-01-16",
    dueTime: "5:30 PM",
    createdAt: "2024-01-11",
  },
  {
    id: "TSK-004",
    title: "Parking Lot Maintenance",
    description: "Repair potholes and repaint parking lines",
    location: "Main Parking Area",
    assignee: "Emily Brown",
    assigneeInitials: "EB",
    priority: "high",
    status: "completed",
    dueDate: "2024-01-14",
    dueTime: "11:00 AM",
    createdAt: "2024-01-08",
  },
  {
    id: "TSK-005",
    title: "Fire Extinguisher Check",
    description: "Monthly fire safety equipment inspection",
    location: "All Buildings",
    assignee: "Alex Wilson",
    assigneeInitials: "AW",
    priority: "high",
    status: "overdue",
    dueDate: "2024-01-10",
    dueTime: "3:00 PM",
    createdAt: "2024-01-05",
  },
  {
    id: "TSK-006",
    title: "Landscape Maintenance",
    description: "Trim bushes and mow lawns in front area",
    location: "Front Entrance",
    assignee: "Tom Garcia",
    assigneeInitials: "TG",
    priority: "medium",
    status: "in-progress",
    dueDate: "2024-01-15",
    dueTime: "1:00 PM",
    createdAt: "2024-01-13",
  },
];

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

const Tasks = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [tasksList, setTasksList] = useState<Task[]>(() => {
    const saved = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!saved) return tasks;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as Task[];
    } catch {
      // ignore
    }
    return tasks;
  });
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [viewDetailsOpen, setViewDetailsOpen] = useState(false);
  const [editTaskOpen, setEditTaskOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    title: "",
    description: "",
    location: "",
    assignee: "",
    priority: "medium" as Task["priority"],
    status: "pending" as Task["status"],
    dueDate: "",
    dueTime: "",
    attachmentFileName: "",
    attachmentNote: "",
  });
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    assignee: "",
    priority: "medium" as Task["priority"],
    status: "pending" as Task["status"],
    dueDate: "",
    dueTime: "",
    attachmentFileName: "",
    attachmentNote: "",
  });

  useEffect(() => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasksList));
  }, [tasksList]);

  const handleCreateTask = () => {
    if (formData.title && formData.assignee && formData.dueDate) {
      const newTask: Task = {
        id: `TSK-${Date.now().toString().slice(-6)}`,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        assignee: formData.assignee,
        assigneeInitials: formData.assignee
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
          .toUpperCase(),
        priority: formData.priority,
        status: formData.status,
        dueDate: formData.dueDate,
        dueTime: formData.dueTime,
        createdAt: new Date().toISOString().split("T")[0],
        attachmentFileName: formData.attachmentFileName || "",
        attachmentNote: formData.attachmentNote || "",
      };

      setTasksList((prev) => [newTask, ...prev]);
      setCreateTaskOpen(false);
      setFormData({
        title: "",
        description: "",
        location: "",
        assignee: "",
        priority: "medium",
        status: "pending",
        dueDate: "",
        dueTime: "",
        attachmentFileName: "",
        attachmentNote: "",
      });
    }
  };

  const handleViewDetails = (task: Task) => {
    setSelectedTask(task);
    setViewDetailsOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setEditFormData({
      title: task.title,
      description: task.description,
      location: task.location,
      assignee: task.assignee,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      dueTime: task.dueTime,
      attachmentFileName: task.attachmentFileName || "",
      attachmentNote: task.attachmentNote || "",
    });
    setEditTaskOpen(true);
  };

  const handleReassign = (task: Task) => {
    setSelectedTask(task);
    setEditFormData({ ...editFormData, assignee: task.assignee });
    setReassignOpen(true);
  };

  const handleDeleteConfirm = (task: Task) => {
    setSelectedTask(task);
    setDeleteConfirmOpen(true);
  };

  const saveEditTask = () => {
    if (selectedTask) {
      setTasksList(
        tasksList.map((t) =>
          t.id === selectedTask.id
            ? {
                ...t,
                title: editFormData.title,
                description: editFormData.description,
                location: editFormData.location,
                assignee: editFormData.assignee,
                priority: editFormData.priority,
                status: editFormData.status,
                dueDate: editFormData.dueDate,
                dueTime: editFormData.dueTime,
                attachmentFileName: editFormData.attachmentFileName || "",
                attachmentNote: editFormData.attachmentNote || "",
              }
            : t
        )
      );
      setEditTaskOpen(false);
      setSelectedTask(null);
    }
  };

  const saveReassign = () => {
    if (selectedTask) {
      setTasksList(
        tasksList.map((t) =>
          t.id === selectedTask.id
            ? {
                ...t,
                assignee: editFormData.assignee,
                assigneeInitials: editFormData.assignee
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase(),
              }
            : t
        )
      );
      setReassignOpen(false);
      setSelectedTask(null);
    }
  };

  const confirmDelete = () => {
    if (selectedTask) {
      setTasksList(tasksList.filter((t) => t.id !== selectedTask.id));
      setDeleteConfirmOpen(false);
      setSelectedTask(null);
    }
  };

  const filteredTasks = tasksList.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.assignee.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Task Management</h1>
            <p className="text-muted-foreground mt-1">
              Create, assign, and track all tasks across locations.
            </p>
          </div>
          <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Create Task
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Task</DialogTitle>
                <DialogDescription>Create and assign a new task to team members</DialogDescription>
              </DialogHeader>
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Task Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., HVAC Filter Replacement"
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Provide task details..."
                    className="w-full rounded-md border px-3 py-2 min-h-24 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Location *</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="e.g., Building A - Floor 3"
                      className="w-full rounded-md border px-3 py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Assignee *</label>
                    <select
                      value={formData.assignee}
                      onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      required
                    >
                      <option value="">Select assignee</option>
                      <option value="John Doe">John Doe</option>
                      <option value="Sarah Miller">Sarah Miller</option>
                      <option value="Mike Johnson">Mike Johnson</option>
                      <option value="Emily Brown">Emily Brown</option>
                      <option value="Alex Wilson">Alex Wilson</option>
                      <option value="Tom Garcia">Tom Garcia</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value as Task["priority"] })}
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as Task["status"] })}
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="overdue">Overdue</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Due Date *</label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Due Time</label>
                  <input
                    type="time"
                    value={formData.dueTime}
                    onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Attachment File Name</label>
                    <input
                      type="text"
                      value={formData.attachmentFileName}
                      onChange={(e) => setFormData({ ...formData, attachmentFileName: e.target.value })}
                      placeholder="e.g., photo.jpg"
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Attachment Note</label>
                    <input
                      type="text"
                      value={formData.attachmentNote}
                      onChange={(e) => setFormData({ ...formData, attachmentNote: e.target.value })}
                      placeholder="e.g., before/after photo"
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                </div>
              </form>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setCreateTaskOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateTask}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Task
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <Card className="shadow-soft">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                More Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tasks Table */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              All Tasks ({filteredTasks.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTasks.map((task) => (
                    <TableRow key={task.id} className="hover:bg-muted/30">
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {task.id}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{task.title}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-xs">
                            {task.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="bg-accent/10 text-accent text-xs">
                              {task.assigneeInitials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{task.assignee}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {task.location}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={priorityClasses[task.priority]} variant="secondary">
                          {task.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusClasses[task.status]} variant="secondary">
                          {task.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span>{task.dueTime}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{task.dueDate}</p>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewDetails(task)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditTask(task)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Task
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleReassign(task)}>
                              <User className="mr-2 h-4 w-4" />
                              Reassign
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteConfirm(task)} className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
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

      {/* View Details Dialog */}
      <Dialog open={viewDetailsOpen} onOpenChange={setViewDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Task Details</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4">
              <div className="pb-4 border-b">
                <p className="text-sm text-muted-foreground">{selectedTask.id}</p>
                <p className="text-xl font-semibold">{selectedTask.title}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <p className="text-sm text-muted-foreground mt-1">{selectedTask.description}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Location</label>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                    <MapPin className="h-4 w-4" />
                    {selectedTask.location}
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium">Attachment</label>
                  <div className="mt-1 space-y-1">
                    <p className="text-sm text-muted-foreground">
                      {selectedTask.attachmentFileName ? selectedTask.attachmentFileName : "—"}
                    </p>
                    {selectedTask.attachmentNote ? (
                      <p className="text-sm text-muted-foreground">{selectedTask.attachmentNote}</p>
                    ) : null}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Assignee</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="bg-accent/10 text-accent text-xs">
                        {selectedTask.assigneeInitials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{selectedTask.assignee}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Priority</label>
                  <div className="mt-1">
                    <Badge className={priorityClasses[selectedTask.priority]} variant="secondary">
                      {selectedTask.priority}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <div className="mt-1">
                    <Badge className={statusClasses[selectedTask.status]} variant="secondary">
                      {selectedTask.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Due Date & Time</label>
                  <div className="flex items-center gap-1 text-sm mt-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedTask.dueTime}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedTask.dueDate}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewDetailsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={editTaskOpen} onOpenChange={setEditTaskOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>Update task information and save changes</DialogDescription>
          </DialogHeader>
          {selectedTask && (
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Task Title</label>
                <input
                  type="text"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full rounded-md border px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full rounded-md border px-3 py-2 min-h-24 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Location</label>
                  <input
                    type="text"
                    value={editFormData.location}
                    onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Assignee</label>
                  <select
                    value={editFormData.assignee}
                    onChange={(e) => setEditFormData({ ...editFormData, assignee: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="John Doe">John Doe</option>
                    <option value="Sarah Miller">Sarah Miller</option>
                    <option value="Mike Johnson">Mike Johnson</option>
                    <option value="Emily Brown">Emily Brown</option>
                    <option value="Alex Wilson">Alex Wilson</option>
                    <option value="Tom Garcia">Tom Garcia</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Priority</label>
                  <select
                    value={editFormData.priority}
                    onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value as Task["priority"] })}
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as Task["status"] })}
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editFormData.dueDate}
                    onChange={(e) => setEditFormData({ ...editFormData, dueDate: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Due Time</label>
                <input
                  type="time"
                  value={editFormData.dueTime}
                  onChange={(e) => setEditFormData({ ...editFormData, dueTime: e.target.value })}
                  className="w-full rounded-md border px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Attachment File Name</label>
                  <input
                    type="text"
                    value={editFormData.attachmentFileName}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, attachmentFileName: e.target.value })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Attachment Note</label>
                  <input
                    type="text"
                    value={editFormData.attachmentNote}
                    onChange={(e) => setEditFormData({ ...editFormData, attachmentNote: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>
            </form>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTaskOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveEditTask} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reassign Task Dialog */}
      <Dialog open={reassignOpen} onOpenChange={setReassignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reassign Task</DialogTitle>
            <DialogDescription>Change the task assignee</DialogDescription>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4">
              <div className="p-3 rounded-md bg-muted">
                <p className="text-sm font-medium">Task</p>
                <p className="text-sm mt-1">{selectedTask.title}</p>
              </div>
              <div className="p-3 rounded-md bg-muted">
                <p className="text-sm font-medium">Current Assignee</p>
                <p className="text-sm mt-1">{selectedTask.assignee}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">New Assignee</label>
                <select
                  value={editFormData.assignee}
                  onChange={(e) => setEditFormData({ ...editFormData, assignee: e.target.value })}
                  className="w-full rounded-md border px-3 py-2"
                >
                  <option value="John Doe">John Doe</option>
                  <option value="Sarah Miller">Sarah Miller</option>
                  <option value="Mike Johnson">Mike Johnson</option>
                  <option value="Emily Brown">Emily Brown</option>
                  <option value="Alex Wilson">Alex Wilson</option>
                  <option value="Tom Garcia">Tom Garcia</option>
                </select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReassignOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveReassign} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Reassign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Delete Task</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this task? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedTask && (
            <div className="p-3 rounded-md bg-destructive/10">
              <p className="font-medium">{selectedTask.title}</p>
              <p className="text-sm text-muted-foreground mt-1">{selectedTask.id}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmDelete} variant="destructive">
              Delete Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Tasks;
