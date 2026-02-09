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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  MapPin,
  Building2,
  Phone,
  ClipboardList,
} from "lucide-react";

interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  type: "commercial" | "residential" | "industrial";
  businessUnit?: string;
  notes?: string;
  contactName: string;
  contactPhone: string;
  status: "active" | "inactive";
  tasksCount: number;
}

const locations: Location[] = [
  {
    id: "LOC-001",
    name: "Building A - Corporate Office",
    address: "123 Main Street",
    city: "New York, NY 10001",
    type: "commercial",
    businessUnit: "Corporate",
    notes: "Main HQ. After-hours access requires front desk approval.",
    contactName: "James Wilson",
    contactPhone: "+1 (555) 111-2222",
    status: "active",
    tasksCount: 8,
  },
  {
    id: "LOC-002",
    name: "Building B - Tech Hub",
    address: "456 Innovation Ave",
    city: "San Francisco, CA 94102",
    type: "commercial",
    contactName: "Maria Garcia",
    contactPhone: "+1 (555) 333-4444",
    status: "active",
    tasksCount: 5,
  },
  {
    id: "LOC-003",
    name: "Warehouse C",
    address: "789 Industrial Blvd",
    city: "Los Angeles, CA 90012",
    type: "industrial",
    contactName: "Robert Chen",
    contactPhone: "+1 (555) 555-6666",
    status: "active",
    tasksCount: 12,
  },
  {
    id: "LOC-004",
    name: "Residential Complex D",
    address: "321 Oak Lane",
    city: "Austin, TX 78701",
    type: "residential",
    contactName: "Sarah Thompson",
    contactPhone: "+1 (555) 777-8888",
    status: "active",
    tasksCount: 3,
  },
  {
    id: "LOC-005",
    name: "Old Storage Facility",
    address: "555 Harbor Drive",
    city: "Seattle, WA 98101",
    type: "industrial",
    contactName: "Mike Brown",
    contactPhone: "+1 (555) 999-0000",
    status: "inactive",
    tasksCount: 0,
  },
];

const typeClasses = {
  commercial: "bg-accent/10 text-accent",
  residential: "bg-success/10 text-success",
  industrial: "bg-warning/10 text-warning",
};

const statusClasses = {
  active: "bg-success/10 text-success",
  inactive: "bg-muted text-muted-foreground",
};

const Locations = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [addLocationOpen, setAddLocationOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [viewDetailsOpen, setViewDetailsOpen] = useState(false);
  const [editLocationOpen, setEditLocationOpen] = useState(false);
  const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);
  const [locationsList, setLocationsList] = useState<Location[]>(() => {
    const saved = localStorage.getItem("locations");
    if (!saved) return locations;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as Location[];
    } catch {
      // ignore
    }
    return locations;
  });
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    type: "commercial" as Location["type"],
    businessUnit: "",
    notes: "",
    contactName: "",
    contactPhone: "",
    status: "active" as Location["status"],
    tasksCount: 0,
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    address: "",
    city: "",
    type: "commercial" as Location["type"],
    businessUnit: "",
    notes: "",
    contactName: "",
    contactPhone: "",
    status: "active" as Location["status"],
    tasksCount: 0,
  });

  useEffect(() => {
    localStorage.setItem("locations", JSON.stringify(locationsList));
  }, [locationsList]);

  const handleAddLocation = () => {
    if (!formData.name || !formData.address || !formData.city) return;

    const newLocation: Location = {
      id: `LOC-${Date.now().toString().slice(-6)}`,
      name: formData.name,
      address: formData.address,
      city: formData.city,
      type: formData.type,
      businessUnit: formData.businessUnit || "",
      notes: formData.notes || "",
      contactName: formData.contactName,
      contactPhone: formData.contactPhone,
      status: formData.status,
      tasksCount: Number.isFinite(formData.tasksCount) ? formData.tasksCount : 0,
    };

    setLocationsList((prev) => [newLocation, ...prev]);
    setAddLocationOpen(false);
    setFormData({
      name: "",
      address: "",
      city: "",
      type: "commercial",
      businessUnit: "",
      notes: "",
      contactName: "",
      contactPhone: "",
      status: "active",
      tasksCount: 0,
    });
  };

  const handleViewDetails = (location: Location) => {
    setSelectedLocation(location);
    setViewDetailsOpen(true);
  };

  const handleEditLocation = (location: Location) => {
    setSelectedLocation(location);
    setEditFormData({
      name: location.name,
      address: location.address,
      city: location.city,
      type: location.type,
      businessUnit: location.businessUnit || "",
      notes: location.notes || "",
      contactName: location.contactName,
      contactPhone: location.contactPhone,
      status: location.status,
      tasksCount: location.tasksCount,
    });
    setEditLocationOpen(true);
  };

  const saveEditLocation = () => {
    if (!selectedLocation) return;
    if (!editFormData.name || !editFormData.address || !editFormData.city) return;

    setLocationsList((prev) =>
      prev.map((l) =>
        l.id !== selectedLocation.id
          ? l
          : {
              ...l,
              name: editFormData.name,
              address: editFormData.address,
              city: editFormData.city,
              type: editFormData.type,
              contactName: editFormData.contactName,
              contactPhone: editFormData.contactPhone,
              status: editFormData.status,
              businessUnit: editFormData.businessUnit || "",
              notes: editFormData.notes || "",
              tasksCount: Number.isFinite(editFormData.tasksCount) ? editFormData.tasksCount : 0,
            }
      )
    );

    setEditLocationOpen(false);
    setSelectedLocation(null);
  };

  const handleDeactivateConfirm = (location: Location) => {
    setSelectedLocation(location);
    setDeactivateConfirmOpen(true);
  };

  const confirmToggleActive = () => {
    if (!selectedLocation) return;
    setLocationsList((prev) =>
      prev.map((l) =>
        l.id !== selectedLocation.id
          ? l
          : {
              ...l,
              status: l.status === "inactive" ? "active" : "inactive",
            }
      )
    );
    setDeactivateConfirmOpen(false);
    setSelectedLocation(null);
  };

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return locationsList;

    return locationsList.filter((l) => {
      return (
        l.name.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q)
      );
    });
  }, [locationsList, searchQuery]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Locations Management</h1>
            <p className="text-muted-foreground mt-1">
              Manage service locations and business units.
            </p>
          </div>
          <Dialog open={addLocationOpen} onOpenChange={setAddLocationOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Location
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Location</DialogTitle>
                <DialogDescription>Create a new service location</DialogDescription>
              </DialogHeader>

              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Location Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    placeholder="Building A - Corporate Office"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Address *</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="123 Main Street"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">City/State/Zip *</label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="New York, NY 10001"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as Location["type"] })}
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="commercial">Commercial</option>
                      <option value="residential">Residential</option>
                      <option value="industrial">Industrial</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value as Location["status"] })
                      }
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Active Tasks</label>
                    <input
                      type="number"
                      value={formData.tasksCount}
                      onChange={(e) => setFormData({ ...formData, tasksCount: Number(e.target.value) })}
                      className="w-full rounded-md border px-3 py-2"
                      min={0}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Business Unit</label>
                    <Input
                      value={formData.businessUnit}
                      onChange={(e) => setFormData({ ...formData, businessUnit: e.target.value })}
                      placeholder="e.g., Corporate"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Location Notes</label>
                    <Input
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Short notes"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Contact Name</label>
                    <input
                      type="text"
                      value={formData.contactName}
                      onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="James Wilson"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Contact Phone</label>
                    <input
                      type="text"
                      value={formData.contactPhone}
                      onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="+1 (555) 111-2222"
                    />
                  </div>
                </div>
              </form>

              <DialogFooter>
                <Button variant="outline" onClick={() => setAddLocationOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddLocation} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Location
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Locations</p>
                  <p className="text-2xl font-bold">{locationsList.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Commercial</p>
                  <p className="text-2xl font-bold">
                    {locationsList.filter((l) => l.type === "commercial").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Residential</p>
                  <p className="text-2xl font-bold">
                    {locationsList.filter((l) => l.type === "residential").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Industrial</p>
                  <p className="text-2xl font-bold">
                    {locationsList.filter((l) => l.type === "industrial").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="shadow-soft">
          <CardContent className="pt-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search locations..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Locations Table */}
        <Card className="shadow-soft">
          <CardHeader className="md:flex md:justify-between md:items-center">
            <CardTitle className="text-lg font-semibold">
              Locations ({filteredLocations.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Location</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tasks</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLocations.map((location) => (
                    <TableRow key={location.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div>
                          <p className="font-medium">{location.name}</p>
                          <p className="text-xs text-muted-foreground">{location.id}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <MapPin className="h-3 w-3" />
                            <span>{location.address}</span>
                          </div>
                          <p className="text-xs">{location.city}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={typeClasses[location.type]} variant="secondary">
                          {location.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusClasses[location.status]} variant="secondary">
                          {location.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <ClipboardList className="h-3 w-3 text-muted-foreground" />
                          <span className="font-medium">{location.tasksCount}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Building2 className="h-3 w-3" />
                            <span>{location.contactName}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm">
                            <Phone className="h-3 w-3" />
                            <span>{location.contactPhone}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewDetails(location)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditLocation(location)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Location
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeactivateConfirm(location)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              {location.status === "inactive" ? "Activate" : "Deactivate"}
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

      <Dialog open={viewDetailsOpen} onOpenChange={setViewDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Location Details</DialogTitle>
          </DialogHeader>
          {selectedLocation && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4 border-b pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold">{selectedLocation.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedLocation.id}</p>
                  </div>
                </div>
                <Badge className={statusClasses[selectedLocation.status]} variant="secondary">
                  {selectedLocation.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium">Address</label>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedLocation.address}, {selectedLocation.city}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Type</label>
                  <div className="mt-1">
                    <Badge className={typeClasses[selectedLocation.type]} variant="secondary">
                      {selectedLocation.type}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Active Tasks</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedLocation.tasksCount} tasks</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Contact</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedLocation.contactName || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Phone</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedLocation.contactPhone || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Business Unit</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedLocation.businessUnit || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Notes</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedLocation.notes || "—"}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewDetailsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editLocationOpen} onOpenChange={setEditLocationOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Location</DialogTitle>
            <DialogDescription>Update location information and save changes</DialogDescription>
          </DialogHeader>
          {selectedLocation && (
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Location Name *</label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full rounded-md border px-3 py-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Address *</label>
                  <input
                    type="text"
                    value={editFormData.address}
                    onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">City/State/Zip *</label>
                  <input
                    type="text"
                    value={editFormData.city}
                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select
                    value={editFormData.type}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, type: e.target.value as Location["type"] })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="commercial">Commercial</option>
                    <option value="residential">Residential</option>
                    <option value="industrial">Industrial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, status: e.target.value as Location["status"] })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Active Tasks</label>
                  <input
                    type="number"
                    value={editFormData.tasksCount}
                    onChange={(e) => setEditFormData({ ...editFormData, tasksCount: Number(e.target.value) })}
                    className="w-full rounded-md border px-3 py-2"
                    min={0}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Business Unit</label>
                  <Input
                    value={editFormData.businessUnit}
                    onChange={(e) => setEditFormData({ ...editFormData, businessUnit: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Location Notes</label>
                  <Input
                    value={editFormData.notes}
                    onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Contact Name</label>
                  <input
                    type="text"
                    value={editFormData.contactName}
                    onChange={(e) => setEditFormData({ ...editFormData, contactName: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={editFormData.contactPhone}
                    onChange={(e) => setEditFormData({ ...editFormData, contactPhone: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>
            </form>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditLocationOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveEditLocation} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deactivateConfirmOpen} onOpenChange={setDeactivateConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">
              {selectedLocation?.status === "inactive" ? "Activate Location" : "Deactivate Location"}
            </DialogTitle>
            <DialogDescription>
              {selectedLocation?.status === "inactive"
                ? "This location will be marked as active again."
                : "This location will be marked as inactive. You can activate it again later."}
            </DialogDescription>
          </DialogHeader>
          {selectedLocation && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p className="font-medium">{selectedLocation.name}</p>
              <p className="text-muted-foreground">{selectedLocation.id}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeactivateConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmToggleActive}>
              {selectedLocation?.status === "inactive" ? "Activate" : "Deactivate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Locations;
