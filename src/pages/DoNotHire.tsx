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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Search, MoreHorizontal, Eye, Edit, Trash2, UserX } from "lucide-react";

interface BlacklistItem {
  id: string;
  name: string;
  reason: string;
  incidentNotes: string;
  addedAt: string;
  status: "active" | "resolved";
}

const DNH_STORAGE_KEY = "do_not_hire";

const seedItems: BlacklistItem[] = [
  {
    id: "DNH-001",
    name: "Sample Candidate",
    reason: "Policy violation",
    incidentNotes: "Repeated no-shows during probation.",
    addedAt: "2026-02-03",
    status: "active",
  },
];

const statusClasses = {
  active: "bg-destructive/10 text-destructive",
  resolved: "bg-success/10 text-success",
};

export default function DoNotHire() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date_desc" | "date_asc" | "name_asc" | "name_desc" | "status">("date_desc");
  const [addOpen, setAddOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [selected, setSelected] = useState<BlacklistItem | null>(null);

  const [items, setItems] = useState<BlacklistItem[]>(() => {
    const saved = localStorage.getItem(DNH_STORAGE_KEY);
    if (!saved) return seedItems;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as BlacklistItem[];
    } catch {
      // ignore
    }
    return seedItems;
  });

  const [formData, setFormData] = useState({
    name: "",
    reason: "",
    incidentNotes: "",
    status: "active" as BlacklistItem["status"],
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    reason: "",
    incidentNotes: "",
    status: "active" as BlacklistItem["status"],
  });

  useEffect(() => {
    localStorage.setItem(DNH_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = !q
      ? items
      : items.filter((i) => {
      return i.name.toLowerCase().includes(q) || i.reason.toLowerCase().includes(q);
    });

    const sorted = base.slice().sort((a, b) => {
      if (sortBy === "name_asc") return a.name.localeCompare(b.name);
      if (sortBy === "name_desc") return b.name.localeCompare(a.name);
      if (sortBy === "status") return a.status.localeCompare(b.status);
      if (sortBy === "date_asc") return a.addedAt.localeCompare(b.addedAt);
      return b.addedAt.localeCompare(a.addedAt);
    });
    return sorted;
  }, [items, searchQuery, sortBy]);

  const addItem = () => {
    if (!formData.name || !formData.reason) return;
    const next: BlacklistItem = {
      id: `DNH-${Date.now().toString().slice(-6)}`,
      name: formData.name,
      reason: formData.reason,
      incidentNotes: formData.incidentNotes,
      status: formData.status,
      addedAt: new Date().toISOString().split("T")[0],
    };
    setItems((prev) => [next, ...prev]);
    setAddOpen(false);
    setFormData({ name: "", reason: "", incidentNotes: "", status: "active" });
  };

  const onView = (i: BlacklistItem) => {
    setSelected(i);
    setViewOpen(true);
  };

  const onEdit = (i: BlacklistItem) => {
    setSelected(i);
    setEditFormData({
      name: i.name,
      reason: i.reason,
      incidentNotes: i.incidentNotes,
      status: i.status,
    });
    setEditOpen(true);
  };

  const saveEdit = () => {
    if (!selected) return;
    if (!editFormData.name || !editFormData.reason) return;
    setItems((prev) =>
      prev.map((i) =>
        i.id !== selected.id
          ? i
          : {
              ...i,
              name: editFormData.name,
              reason: editFormData.reason,
              incidentNotes: editFormData.incidentNotes,
              status: editFormData.status,
            }
      )
    );
    setEditOpen(false);
    setSelected(null);
  };

  const onRemove = (i: BlacklistItem) => {
    setSelected(i);
    setRemoveOpen(true);
  };

  const confirmRemove = () => {
    if (!selected) return;
    setItems((prev) => prev.filter((i) => i.id !== selected.id));
    setRemoveOpen(false);
    setSelected(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Do Not Hire List</h1>
            <p className="text-muted-foreground mt-1">Maintain a blacklist of profiles and incidents.</p>
          </div>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Do Not Hire Record</DialogTitle>
                <DialogDescription>Create a new blacklist entry</DialogDescription>
              </DialogHeader>
              <form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Name *</label>
                    <input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Reason *</label>
                    <input
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Incident Notes</label>
                  <textarea
                    value={formData.incidentNotes}
                    onChange={(e) => setFormData({ ...formData, incidentNotes: e.target.value })}
                    className="w-full rounded-md border px-3 py-2 min-h-24 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value as BlacklistItem["status"] })
                      }
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="active">Active</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              </form>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={addItem} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="shadow-soft">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search records..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="w-full sm:w-56">
                <label className="block text-xs text-muted-foreground mb-1">Sort</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-full rounded-md border px-3 py-2"
                >
                  <option value="date_desc">Date (Newest)</option>
                  <option value="date_asc">Date (Oldest)</option>
                  <option value="name_asc">Name (A-Z)</option>
                  <option value="name_desc">Name (Z-A)</option>
                  <option value="status">Status</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Records ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Profile</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((i) => (
                    <TableRow key={i.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                            <UserX className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">{i.name}</p>
                            <p className="text-xs text-muted-foreground">{i.id}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{i.reason}</TableCell>
                      <TableCell>
                        <Badge className={statusClasses[i.status]} variant="secondary">
                          {i.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{i.addedAt}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onView(i)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onEdit(i)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onRemove(i)} className="text-destructive">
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

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Record Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="border-b pb-4">
                <p className="text-sm text-muted-foreground">{selected.id}</p>
                <p className="text-xl font-semibold">{selected.name}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Reason</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.reason}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <div className="mt-1">
                    <Badge className={statusClasses[selected.status]} variant="secondary">
                      {selected.status}
                    </Badge>
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium">Incident Notes</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.incidentNotes || "—"}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Record</DialogTitle>
            <DialogDescription>Update record and save changes</DialogDescription>
          </DialogHeader>
          {selected && (
            <form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Reason *</label>
                  <input
                    value={editFormData.reason}
                    onChange={(e) => setEditFormData({ ...editFormData, reason: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Incident Notes</label>
                <textarea
                  value={editFormData.incidentNotes}
                  onChange={(e) => setEditFormData({ ...editFormData, incidentNotes: e.target.value })}
                  className="w-full rounded-md border px-3 py-2 min-h-24 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, status: e.target.value as BlacklistItem["status"] })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="active">Active</option>
                    <option value="resolved">Resolved</option>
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

      <Dialog open={removeOpen} onOpenChange={setRemoveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Remove Record</DialogTitle>
            <DialogDescription>This entry will be removed from the list.</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p className="font-medium">{selected.name}</p>
              <p className="text-muted-foreground">{selected.id}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmRemove}>
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
