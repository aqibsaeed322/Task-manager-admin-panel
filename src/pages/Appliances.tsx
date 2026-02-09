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
import {
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Wrench,
} from "lucide-react";

interface Appliance {
  id: string;
  name: string;
  type: "residential" | "commercial";
  location: string;
  purchaseDate: string;
  warrantyUntil: string;
  status: "active" | "inactive";
  tagPhotoFileName?: string;
}

const APPLIANCES_STORAGE_KEY = "appliances";

const seedAppliances: Appliance[] = [
  {
    id: "APP-001",
    name: "Dishwasher - Kitchen 1",
    type: "residential",
    location: "Residential Complex D",
    purchaseDate: "2023-02-10",
    warrantyUntil: "2025-02-10",
    status: "active",
    tagPhotoFileName: "tag_app_001.jpg",
  },
  {
    id: "APP-002",
    name: "HVAC Unit - Floor 3",
    type: "commercial",
    location: "Building A - Corporate Office",
    purchaseDate: "2022-05-01",
    warrantyUntil: "2026-05-01",
    status: "active",
    tagPhotoFileName: "hvac_tag.png",
  },
  {
    id: "APP-003",
    name: "Generator - Backup",
    type: "commercial",
    location: "Warehouse C",
    purchaseDate: "2020-09-15",
    warrantyUntil: "2023-09-15",
    status: "inactive",
    tagPhotoFileName: "",
  },
];

const statusClasses = {
  active: "bg-success/10 text-success",
  inactive: "bg-muted text-muted-foreground",
};

const typeClasses = {
  residential: "bg-success/10 text-success",
  commercial: "bg-accent/10 text-accent",
} as const;

export default function Appliances() {
  const [searchQuery, setSearchQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [selected, setSelected] = useState<Appliance | null>(null);

  const [appliancesList, setAppliancesList] = useState<Appliance[]>(() => {
    const saved = localStorage.getItem(APPLIANCES_STORAGE_KEY);
    if (!saved) return seedAppliances.filter(Boolean);
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as Appliance[];
    } catch {
      // ignore
    }
    return seedAppliances.filter(Boolean);
  });

  const [formData, setFormData] = useState({
    name: "",
    type: "commercial" as Appliance["type"],
    location: "",
    purchaseDate: "",
    warrantyUntil: "",
    status: "active" as Appliance["status"],
    tagPhotoFileName: "",
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    type: "commercial" as Appliance["type"],
    location: "",
    purchaseDate: "",
    warrantyUntil: "",
    status: "active" as Appliance["status"],
    tagPhotoFileName: "",
  });

  useEffect(() => {
    localStorage.setItem(APPLIANCES_STORAGE_KEY, JSON.stringify(appliancesList));
  }, [appliancesList]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return appliancesList;
    return appliancesList.filter((a) => {
      return (
        a.name.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q)
      );
    });
  }, [appliancesList, searchQuery]);

  const handleAdd = () => {
    if (!formData.name || !formData.location) return;
    const next: Appliance = {
      id: `APP-${Date.now().toString().slice(-6)}`,
      name: formData.name,
      type: formData.type,
      location: formData.location,
      purchaseDate: formData.purchaseDate,
      warrantyUntil: formData.warrantyUntil,
      status: formData.status,
      tagPhotoFileName: formData.tagPhotoFileName || "",
    };
    setAppliancesList((prev) => [next, ...prev]);
    setAddOpen(false);
    setFormData({
      name: "",
      type: "commercial",
      location: "",
      purchaseDate: "",
      warrantyUntil: "",
      status: "active",
      tagPhotoFileName: "",
    });
  };

  const onView = (a: Appliance) => {
    setSelected(a);
    setViewOpen(true);
  };

  const onEdit = (a: Appliance) => {
    setSelected(a);
    setEditFormData({
      name: a.name,
      type: a.type,
      location: a.location,
      purchaseDate: a.purchaseDate,
      warrantyUntil: a.warrantyUntil,
      status: a.status,
      tagPhotoFileName: a.tagPhotoFileName || "",
    });
    setEditOpen(true);
  };

  const onSaveEdit = () => {
    if (!selected) return;
    if (!editFormData.name || !editFormData.location) return;
    setAppliancesList((prev) =>
      prev.map((a) =>
        a.id !== selected.id
          ? a
          : {
              ...a,
              name: editFormData.name,
              type: editFormData.type,
              location: editFormData.location,
              purchaseDate: editFormData.purchaseDate,
              warrantyUntil: editFormData.warrantyUntil,
              status: editFormData.status,
              tagPhotoFileName: editFormData.tagPhotoFileName || "",
            }
      )
    );
    setEditOpen(false);
    setSelected(null);
  };

  const onDeactivate = (a: Appliance) => {
    setSelected(a);
    setDeactivateOpen(true);
  };

  const confirmToggle = () => {
    if (!selected) return;
    setAppliancesList((prev) =>
      prev.map((a) =>
        a.id !== selected.id
          ? a
          : {
              ...a,
              status: a.status === "inactive" ? "active" : "inactive",
            }
      )
    );
    setDeactivateOpen(false);
    setSelected(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Appliances Management</h1>
            <p className="text-muted-foreground mt-1">
              Track appliances, warranties, and assignments by location.
            </p>
          </div>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Appliance
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Appliance</DialogTitle>
                <DialogDescription>Create a new appliance record</DialogDescription>
              </DialogHeader>
              <form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Name *</label>
                    <input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="HVAC Unit - Floor 2"
                      required
                    />
                  </div>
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
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Tag Photo (File Name)</label>
                  <input
                    value={formData.tagPhotoFileName}
                    onChange={(e) => setFormData({ ...formData, tagPhotoFileName: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    placeholder="e.g., tag_photo.jpg"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value as Appliance["type"] })
                      }
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="commercial">Commercial</option>
                      <option value="residential">Residential</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Purchase Date</label>
                    <input
                      type="date"
                      value={formData.purchaseDate}
                      onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Warranty Until</label>
                    <input
                      type="date"
                      value={formData.warrantyUntil}
                      onChange={(e) => setFormData({ ...formData, warrantyUntil: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value as Appliance["status"] })
                      }
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </form>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAdd} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Appliance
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
                placeholder="Search appliances..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold md:text-xl">Appliances ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Appliance</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Warranty</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((a) => (
                    <TableRow key={a.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                            <Wrench className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">{a.name}</p>
                            <p className="text-xs text-muted-foreground">{a.id}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={typeClasses[a.type]} variant="secondary">
                          {a.type}
                        </Badge>
                      </TableCell>
                      <TableCell>{a.location}</TableCell>
                      <TableCell className="text-muted-foreground">{a.warrantyUntil || "—"}</TableCell>
                      <TableCell>
                        <Badge className={statusClasses[a.status]} variant="secondary">
                          {a.status}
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
                            <DropdownMenuItem onClick={() => onView(a)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onEdit(a)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onDeactivate(a)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              {a.status === "inactive" ? "Activate" : "Deactivate"}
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
            <DialogTitle>Appliance Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="border-b pb-4">
                <p className="text-sm text-muted-foreground">{selected.id}</p>
                <p className="text-xl font-semibold">{selected.name}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Type</label>
                  <div className="mt-1">
                    <Badge className={typeClasses[selected.type]} variant="secondary">
                      {selected.type}
                    </Badge>
                  </div>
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
                  <label className="text-sm font-medium">Location</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.location}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Purchase Date</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.purchaseDate || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Warranty Until</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.warrantyUntil || "—"}</p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium">Tag Photo (File)</label>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selected.tagPhotoFileName ? selected.tagPhotoFileName : "—"}
                  </p>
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
            <DialogTitle>Edit Appliance</DialogTitle>
            <DialogDescription>Update appliance information and save changes</DialogDescription>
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
                  <label className="block text-sm font-medium mb-1">Location *</label>
                  <input
                    value={editFormData.location}
                    onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Tag Photo (File Name)</label>
                <input
                  value={editFormData.tagPhotoFileName}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, tagPhotoFileName: e.target.value })
                  }
                  className="w-full rounded-md border px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select
                    value={editFormData.type}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, type: e.target.value as Appliance["type"] })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="commercial">Commercial</option>
                    <option value="residential">Residential</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Purchase Date</label>
                  <input
                    type="date"
                    value={editFormData.purchaseDate}
                    onChange={(e) => setEditFormData({ ...editFormData, purchaseDate: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Warranty Until</label>
                  <input
                    type="date"
                    value={editFormData.warrantyUntil}
                    onChange={(e) => setEditFormData({ ...editFormData, warrantyUntil: e.target.value })}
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
                      setEditFormData({ ...editFormData, status: e.target.value as Appliance["status"] })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </form>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onSaveEdit} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deactivateOpen} onOpenChange={setDeactivateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">
              {selected?.status === "inactive" ? "Activate Appliance" : "Deactivate Appliance"}
            </DialogTitle>
            <DialogDescription>
              {selected?.status === "inactive"
                ? "This appliance will be marked as active again."
                : "This appliance will be marked as inactive."}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p className="font-medium">{selected.name}</p>
              <p className="text-muted-foreground">{selected.id}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeactivateOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmToggle}>
              {selected?.status === "inactive" ? "Activate" : "Deactivate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
