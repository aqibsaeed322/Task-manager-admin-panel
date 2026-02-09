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
  Car,
  Calendar,
  Gauge,
} from "lucide-react";

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: string;
  licensePlate: string;
  vin: string;
  mileage: string;
  status: "active" | "maintenance" | "inactive";
  lastInspection: string;
  nextInspection: string;
  assignedTo: string;
  registrationFileName?: string;
  insuranceFileName?: string;
}

const vehicles: Vehicle[] = [
  {
    id: "VH-001",
    make: "Ford",
    model: "F-150",
    year: "2022",
    licensePlate: "ABC-1234",
    vin: "1FTEW1EP5NFA12345",
    mileage: "25,430 mi",
    status: "active",
    lastInspection: "2023-12-15",
    nextInspection: "2024-06-15",
    assignedTo: "John Doe",
    registrationFileName: "registration_vh_001.pdf",
    insuranceFileName: "insurance_vh_001.pdf",
  },
  {
    id: "VH-002",
    make: "Chevrolet",
    model: "Express Van",
    year: "2021",
    licensePlate: "DEF-5678",
    vin: "1GCGG25K571234567",
    mileage: "42,150 mi",
    status: "active",
    lastInspection: "2023-11-20",
    nextInspection: "2024-05-20",
    assignedTo: "Mike Johnson",
    registrationFileName: "reg_vh_002.pdf",
    insuranceFileName: "insurance_vh_002.pdf",
  },
  {
    id: "VH-003",
    make: "Toyota",
    model: "Tacoma",
    year: "2023",
    licensePlate: "GHI-9012",
    vin: "5TFCZ5AN1PX123456",
    mileage: "12,890 mi",
    status: "maintenance",
    lastInspection: "2024-01-05",
    nextInspection: "2024-07-05",
    assignedTo: "Emily Brown",
  },
  {
    id: "VH-004",
    make: "RAM",
    model: "ProMaster",
    year: "2020",
    licensePlate: "JKL-3456",
    vin: "3C6TRVDG4LE123456",
    mileage: "68,200 mi",
    status: "active",
    lastInspection: "2023-10-10",
    nextInspection: "2024-04-10",
    assignedTo: "Alex Wilson",
  },
  {
    id: "VH-005",
    make: "Ford",
    model: "Transit",
    year: "2019",
    licensePlate: "MNO-7890",
    vin: "1FTBW2CM8KKB12345",
    mileage: "89,500 mi",
    status: "inactive",
    lastInspection: "2023-08-25",
    nextInspection: "2024-02-25",
    assignedTo: "-",
  },
];

const statusClasses = {
  active: "bg-success/10 text-success",
  maintenance: "bg-warning/10 text-warning",
  inactive: "bg-muted text-muted-foreground",
};

function parseISODate(date: string) {
  if (!date) return null;
  const d = new Date(date + "T00:00:00");
  return Number.isNaN(d.getTime()) ? null : d;
}

function daysUntil(date: string) {
  const d = parseISODate(date);
  if (!d) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = d.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

const Vehicles = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [addVehicleOpen, setAddVehicleOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [viewDetailsOpen, setViewDetailsOpen] = useState(false);
  const [editVehicleOpen, setEditVehicleOpen] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
  const [vehiclesList, setVehiclesList] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem("vehicles");
    if (!saved) return vehicles;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as Vehicle[];
    } catch {
      // ignore
    }
    return vehicles;
  });
  const [formData, setFormData] = useState({
    make: "",
    model: "",
    year: "",
    licensePlate: "",
    vin: "",
    mileage: "",
    status: "active" as Vehicle["status"],
    lastInspection: "",
    nextInspection: "",
    assignedTo: "",
    registrationFileName: "",
    insuranceFileName: "",
  });

  const [editFormData, setEditFormData] = useState({
    make: "",
    model: "",
    year: "",
    licensePlate: "",
    vin: "",
    mileage: "",
    status: "active" as Vehicle["status"],
    lastInspection: "",
    nextInspection: "",
    assignedTo: "",
    registrationFileName: "",
    insuranceFileName: "",
  });

  useEffect(() => {
    localStorage.setItem("vehicles", JSON.stringify(vehiclesList));
  }, [vehiclesList]);

  const handleAddVehicle = () => {
    if (!formData.make || !formData.model || !formData.year || !formData.licensePlate) return;

    const newVehicle: Vehicle = {
      id: `VH-${Date.now().toString().slice(-6)}`,
      make: formData.make,
      model: formData.model,
      year: formData.year,
      licensePlate: formData.licensePlate,
      vin: formData.vin,
      mileage: formData.mileage,
      status: formData.status,
      lastInspection: formData.lastInspection,
      nextInspection: formData.nextInspection,
      assignedTo: formData.assignedTo || "-",
      registrationFileName: formData.registrationFileName || "",
      insuranceFileName: formData.insuranceFileName || "",
    };

    setVehiclesList((prev) => [newVehicle, ...prev]);
    setAddVehicleOpen(false);
    setFormData({
      make: "",
      model: "",
      year: "",
      licensePlate: "",
      vin: "",
      mileage: "",
      status: "active",
      lastInspection: "",
      nextInspection: "",
      assignedTo: "",
      registrationFileName: "",
      insuranceFileName: "",
    });
  };

  const handleViewDetails = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setViewDetailsOpen(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setEditFormData({
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      licensePlate: vehicle.licensePlate,
      vin: vehicle.vin,
      mileage: vehicle.mileage,
      status: vehicle.status,
      lastInspection: vehicle.lastInspection,
      nextInspection: vehicle.nextInspection,
      assignedTo: vehicle.assignedTo,
      registrationFileName: vehicle.registrationFileName || "",
      insuranceFileName: vehicle.insuranceFileName || "",
    });
    setEditVehicleOpen(true);
  };

  const saveEditVehicle = () => {
    if (!selectedVehicle) return;
    if (!editFormData.make || !editFormData.model || !editFormData.year || !editFormData.licensePlate) return;

    setVehiclesList((prev) =>
      prev.map((v) =>
        v.id !== selectedVehicle.id
          ? v
          : {
              ...v,
              make: editFormData.make,
              model: editFormData.model,
              year: editFormData.year,
              licensePlate: editFormData.licensePlate,
              vin: editFormData.vin,
              mileage: editFormData.mileage,
              status: editFormData.status,
              lastInspection: editFormData.lastInspection,
              nextInspection: editFormData.nextInspection,
              assignedTo: editFormData.assignedTo || "-",
              registrationFileName: editFormData.registrationFileName || "",
              insuranceFileName: editFormData.insuranceFileName || "",
            }
      )
    );

    setEditVehicleOpen(false);
    setSelectedVehicle(null);
  };

  const handleRemoveConfirm = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setRemoveConfirmOpen(true);
  };

  const confirmRemove = () => {
    if (!selectedVehicle) return;
    setVehiclesList((prev) => prev.filter((v) => v.id !== selectedVehicle.id));
    setRemoveConfirmOpen(false);
    setSelectedVehicle(null);
  };

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return vehiclesList;

    return vehiclesList.filter((v) => {
      const vehicleName = `${v.year} ${v.make} ${v.model}`.toLowerCase();
      return (
        vehicleName.includes(q) ||
        v.licensePlate.toLowerCase().includes(q) ||
        v.assignedTo.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, vehiclesList]);

  const inspectionsDueCount = useMemo(() => {
    const DUE_SOON_DAYS = 30;
    return vehiclesList.filter((v) => {
      const d = daysUntil(v.nextInspection);
      if (d === null) return false;
      return d <= DUE_SOON_DAYS;
    }).length;
  }, [vehiclesList]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Vehicle Management</h1>
            <p className="text-muted-foreground mt-1">
              Track fleet vehicles, inspections, and maintenance schedules.
            </p>
          </div>
          <Dialog open={addVehicleOpen} onOpenChange={setAddVehicleOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Vehicle
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Vehicle</DialogTitle>
                <DialogDescription>Create a new vehicle record and add it to your fleet</DialogDescription>
              </DialogHeader>

              <form className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Make *</label>
                    <input
                      type="text"
                      value={formData.make}
                      onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="Ford"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Model *</label>
                    <input
                      type="text"
                      value={formData.model}
                      onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="F-150"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Year *</label>
                    <input
                      type="text"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="2024"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">License Plate *</label>
                    <input
                      type="text"
                      value={formData.licensePlate}
                      onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="ABC-1234"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">VIN</label>
                    <input
                      type="text"
                      value={formData.vin}
                      onChange={(e) => setFormData({ ...formData, vin: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="1FTEW1EP5NFA12345"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Mileage</label>
                    <input
                      type="text"
                      value={formData.mileage}
                      onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="25,430 mi"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Assigned To</label>
                    <input
                      type="text"
                      value={formData.assignedTo}
                      onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value as Vehicle["status"] })
                      }
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="active">Active</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Last Inspection</label>
                    <input
                      type="date"
                      value={formData.lastInspection}
                      onChange={(e) => setFormData({ ...formData, lastInspection: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Next Inspection</label>
                    <input
                      type="date"
                      value={formData.nextInspection}
                      onChange={(e) => setFormData({ ...formData, nextInspection: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Registration (File Name)</label>
                    <input
                      type="text"
                      value={formData.registrationFileName}
                      onChange={(e) => setFormData({ ...formData, registrationFileName: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="e.g., registration.pdf"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Insurance (File Name)</label>
                    <input
                      type="text"
                      value={formData.insuranceFileName}
                      onChange={(e) => setFormData({ ...formData, insuranceFileName: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="e.g., insurance.pdf"
                    />
                  </div>
                </div>
              </form>

              <DialogFooter>
                <Button variant="outline" onClick={() => setAddVehicleOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddVehicle} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Vehicle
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
                  <Car className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Vehicles</p>
                  <p className="text-2xl font-bold">{vehiclesList.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <Car className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Active</p>
                  <p className="text-2xl font-bold">
                    {vehiclesList.filter((v) => v.status === "active").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Car className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">In Maintenance</p>
                  <p className="text-2xl font-bold">
                    {vehiclesList.filter((v) => v.status === "maintenance").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Inspections Due</p>
                  <p className="text-2xl font-bold">{inspectionsDueCount}</p>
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
                placeholder="Search vehicles..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Vehicles Table */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Fleet Vehicles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>License Plate</TableHead>
                    <TableHead>Mileage</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Next Inspection</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVehicles.map((vehicle) => (
                    <TableRow key={vehicle.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                            <Car className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {vehicle.year} {vehicle.make} {vehicle.model}
                            </p>
                            <p className="text-xs text-muted-foreground">{vehicle.id}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">{vehicle.licensePlate}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Gauge className="h-3 w-3 text-muted-foreground" />
                          {vehicle.mileage}
                        </div>
                      </TableCell>
                      <TableCell>{vehicle.assignedTo}</TableCell>
                      <TableCell>
                        <Badge className={statusClasses[vehicle.status]} variant="secondary">
                          {vehicle.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex flex-col items-end gap-1">
                          <span>{vehicle.nextInspection}</span>
                          {(() => {
                            const d = daysUntil(vehicle.nextInspection);
                            if (d === null) return null;
                            if (d < 0) {
                              return (
                                <Badge variant="secondary" className="bg-destructive/10 text-destructive">
                                  Overdue
                                </Badge>
                              );
                            }
                            if (d <= 30) {
                              return (
                                <Badge variant="secondary" className="bg-warning/10 text-warning">
                                  Due Soon
                                </Badge>
                              );
                            }
                            return null;
                          })()}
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
                            <DropdownMenuItem onClick={() => handleViewDetails(vehicle)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditVehicle(vehicle)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Vehicle
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleRemoveConfirm(vehicle)}
                              className="text-destructive"
                            >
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

      <Dialog open={viewDetailsOpen} onOpenChange={setViewDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Vehicle Details</DialogTitle>
          </DialogHeader>
          {selectedVehicle && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4 border-b pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <Car className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold">
                      {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
                    </p>
                    <p className="text-sm text-muted-foreground">{selectedVehicle.id}</p>
                  </div>
                </div>
                <Badge className={statusClasses[selectedVehicle.status]} variant="secondary">
                  {selectedVehicle.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">License Plate</label>
                  <p className="mt-1 text-sm text-muted-foreground font-mono">{selectedVehicle.licensePlate}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">VIN</label>
                  <p className="mt-1 text-sm text-muted-foreground break-all">{selectedVehicle.vin || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Mileage</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedVehicle.mileage || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Assigned To</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedVehicle.assignedTo || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Last Inspection</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedVehicle.lastInspection || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Next Inspection</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedVehicle.nextInspection || "—"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Registration (File)</label>
                  <p className="mt-1 text-sm text-muted-foreground break-all">
                    {selectedVehicle.registrationFileName ? selectedVehicle.registrationFileName : "—"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Insurance (File)</label>
                  <p className="mt-1 text-sm text-muted-foreground break-all">
                    {selectedVehicle.insuranceFileName ? selectedVehicle.insuranceFileName : "—"}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewDetailsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editVehicleOpen} onOpenChange={setEditVehicleOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Vehicle</DialogTitle>
            <DialogDescription>Update vehicle information and save changes</DialogDescription>
          </DialogHeader>
          {selectedVehicle && (
            <form className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Make *</label>
                  <input
                    type="text"
                    value={editFormData.make}
                    onChange={(e) => setEditFormData({ ...editFormData, make: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Model *</label>
                  <input
                    type="text"
                    value={editFormData.model}
                    onChange={(e) => setEditFormData({ ...editFormData, model: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Year *</label>
                  <input
                    type="text"
                    value={editFormData.year}
                    onChange={(e) => setEditFormData({ ...editFormData, year: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">License Plate *</label>
                  <input
                    type="text"
                    value={editFormData.licensePlate}
                    onChange={(e) => setEditFormData({ ...editFormData, licensePlate: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">VIN</label>
                  <input
                    type="text"
                    value={editFormData.vin}
                    onChange={(e) => setEditFormData({ ...editFormData, vin: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Mileage</label>
                  <input
                    type="text"
                    value={editFormData.mileage}
                    onChange={(e) => setEditFormData({ ...editFormData, mileage: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Assigned To</label>
                  <input
                    type="text"
                    value={editFormData.assignedTo}
                    onChange={(e) => setEditFormData({ ...editFormData, assignedTo: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, status: e.target.value as Vehicle["status"] })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="active">Active</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Last Inspection</label>
                  <input
                    type="date"
                    value={editFormData.lastInspection}
                    onChange={(e) => setEditFormData({ ...editFormData, lastInspection: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Next Inspection</label>
                  <input
                    type="date"
                    value={editFormData.nextInspection}
                    onChange={(e) => setEditFormData({ ...editFormData, nextInspection: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Registration (File Name)</label>
                  <input
                    type="text"
                    value={editFormData.registrationFileName}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, registrationFileName: e.target.value })
                    }
                    className="w-full rounded-md border px-3 py-2"
                    placeholder="e.g., registration.pdf"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Insurance (File Name)</label>
                  <input
                    type="text"
                    value={editFormData.insuranceFileName}
                    onChange={(e) => setEditFormData({ ...editFormData, insuranceFileName: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>
            </form>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditVehicleOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveEditVehicle} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={removeConfirmOpen} onOpenChange={setRemoveConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Remove Vehicle</DialogTitle>
            <DialogDescription>
              This vehicle will be removed from the fleet list. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedVehicle && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p className="font-medium">
                {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
              </p>
              <p className="text-muted-foreground">{selectedVehicle.id}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveConfirmOpen(false)}>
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
};

export default Vehicles;
