import { useEffect, useMemo, useState } from "react";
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
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  CalendarClock,
  Mail,
  Phone,
} from "lucide-react";

interface Employee {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  company?: string;
  status: "active" | "inactive" | "on-leave";
  payRate: string;
  hireDate: string;
  shift?: string;
}

const employees: Employee[] = [
  {
    id: "EMP-001",
    name: "John Doe",
    initials: "JD",
    email: "john.doe@company.com",
    phone: "+1 (555) 123-4567",
    role: "Maintenance Technician",
    department: "Maintenance",
    status: "active",
    payRate: "$25/hr",
    hireDate: "2022-03-15",
  },
  {
    id: "EMP-002",
    name: "Sarah Miller",
    initials: "SM",
    email: "sarah.miller@company.com",
    phone: "+1 (555) 234-5678",
    role: "Cleaning Supervisor",
    department: "Cleaning",
    status: "active",
    payRate: "$28/hr",
    hireDate: "2021-08-20",
  },
  {
    id: "EMP-003",
    name: "Mike Johnson",
    initials: "MJ",
    email: "mike.johnson@company.com",
    phone: "+1 (555) 345-6789",
    role: "Field Technician",
    department: "Field Operations",
    status: "on-leave",
    payRate: "$26/hr",
    hireDate: "2023-01-10",
  },
  {
    id: "EMP-004",
    name: "Emily Brown",
    initials: "EB",
    email: "emily.brown@company.com",
    phone: "+1 (555) 456-7890",
    role: "Grounds Keeper",
    department: "Landscaping",
    status: "active",
    payRate: "$22/hr",
    hireDate: "2022-06-01",
  },
  {
    id: "EMP-005",
    name: "Alex Wilson",
    initials: "AW",
    email: "alex.wilson@company.com",
    phone: "+1 (555) 567-8901",
    role: "Security Guard",
    department: "Security",
    status: "active",
    payRate: "$24/hr",
    hireDate: "2022-11-15",
  },
  {
    id: "EMP-006",
    name: "Tom Garcia",
    initials: "TG",
    email: "tom.garcia@company.com",
    phone: "+1 (555) 678-9012",
    role: "HVAC Specialist",
    department: "Maintenance",
    status: "inactive",
    payRate: "$30/hr",
    hireDate: "2020-05-20",
  },
  {
    id: "EMP-007",
    name: "Lisa Chen",
    initials: "LC",
    email: "lisa.chen@company.com",
    phone: "+1 (555) 789-0123",
    role: "Office Cleaner",
    department: "Cleaning",
    status: "active",
    payRate: "$20/hr",
    hireDate: "2023-04-12",
  },
  {
    id: "EMP-008",
    name: "David Park",
    initials: "DP",
    email: "david.park@company.com",
    phone: "+1 (555) 890-1234",
    role: "Electrician",
    department: "Maintenance",
    status: "active",
    payRate: "$32/hr",
    hireDate: "2021-02-28",
  },
];

const statusClasses = {
  active: "bg-success/10 text-success",
  inactive: "bg-muted text-muted-foreground",
  "on-leave": "bg-warning/10 text-warning",
};

const Employees = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [addEmployeeOpen, setAddEmployeeOpen] = useState(false);
  const [employeesList, setEmployeesList] = useState<Employee[]>(() => {
    const saved = localStorage.getItem("employees");
    if (!saved) return employees;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as Employee[];
    } catch {
      // ignore
    }
    return employees;
  });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    department: "",
    company: "",
    status: "active" as Employee["status"],
    payRate: "",
    hireDate: "",
  });

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [viewProfileOpen, setViewProfileOpen] = useState(false);
  const [editEmployeeOpen, setEditEmployeeOpen] = useState(false);
  const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);
  const [shiftOpen, setShiftOpen] = useState(false);

  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    department: "",
    company: "",
    status: "active" as Employee["status"],
    payRate: "",
    hireDate: "",
  });

  const [shiftFormData, setShiftFormData] = useState({
    shift: "",
  });

  useEffect(() => {
    localStorage.setItem("employees", JSON.stringify(employeesList));
  }, [employeesList]);

  const handleAddEmployee = () => {
    if (formData.name && formData.email && formData.department && formData.role) {
      const newEmployee: Employee = {
        id: `EMP-${Date.now().toString().slice(-6)}`,
        name: formData.name,
        initials: formData.name
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
          .toUpperCase(),
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        department: formData.department,
        company: formData.company || "",
        status: formData.status,
        payRate: formData.payRate,
        hireDate: formData.hireDate,
      };

      setEmployeesList((prev) => [newEmployee, ...prev]);
      
      setAddEmployeeOpen(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        role: "",
        department: "",
        company: "",
        status: "active",
        payRate: "",
        hireDate: "",
      });
    }
  };

  const departments = useMemo(
    () => [...new Set(employeesList.map((e) => e.department))],
    [employeesList]
  );

  const roles = useMemo(() => [...new Set(employeesList.map((e) => e.role))], [employeesList]);
  const companies = useMemo(() => [...new Set(employeesList.map((e) => e.company).filter(Boolean))] as string[], [employeesList]);

  const handleViewProfile = (employee: Employee) => {
    setSelectedEmployee(employee);
    setViewProfileOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEditFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      department: employee.department,
      company: employee.company || "",
      status: employee.status,
      payRate: employee.payRate,
      hireDate: employee.hireDate,
    });
    setEditEmployeeOpen(true);
  };

  const saveEditEmployee = () => {
    if (!selectedEmployee) return;
    if (!editFormData.name || !editFormData.email || !editFormData.department || !editFormData.role) return;

    setEmployeesList((prev) =>
      prev.map((e) =>
        e.id !== selectedEmployee.id
          ? e
          : {
              ...e,
              name: editFormData.name,
              initials: editFormData.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase(),
              email: editFormData.email,
              phone: editFormData.phone,
              role: editFormData.role,
              department: editFormData.department,
              company: editFormData.company || "",
              status: editFormData.status,
              payRate: editFormData.payRate,
              hireDate: editFormData.hireDate,
            }
      )
    );
    setEditEmployeeOpen(false);
    setSelectedEmployee(null);
  };

  const handleDeactivateConfirm = (employee: Employee) => {
    setSelectedEmployee(employee);
    setDeactivateConfirmOpen(true);
  };

  const confirmToggleActive = () => {
    if (!selectedEmployee) return;

    setEmployeesList((prev) =>
      prev.map((e) =>
        e.id !== selectedEmployee.id
          ? e
          : {
              ...e,
              status: e.status === "inactive" ? "active" : "inactive",
            }
      )
    );
    setDeactivateConfirmOpen(false);
    setSelectedEmployee(null);
  };

  const handleShift = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShiftFormData({ shift: employee.shift ?? "" });
    setShiftOpen(true);
  };

  const saveShift = () => {
    if (!selectedEmployee) return;

    setEmployeesList((prev) =>
      prev.map((e) =>
        e.id !== selectedEmployee.id
          ? e
          : {
              ...e,
              shift: shiftFormData.shift,
            }
      )
    );
    setShiftOpen(false);
    setSelectedEmployee(null);
  };

  const filteredEmployees = employeesList.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || employee.status === statusFilter;
    const matchesDepartment =
      departmentFilter === "all" || employee.department === departmentFilter;
    const matchesRole = roleFilter === "all" || employee.role === roleFilter;
    const matchesCompany = companyFilter === "all" || (employee.company || "") === companyFilter;
    return matchesSearch && matchesStatus && matchesDepartment && matchesRole && matchesCompany;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Employee Directory</h1>
            <p className="text-muted-foreground mt-1">
              Manage employee profiles, roles, and access levels.
            </p>
          </div>
          <Dialog open={addEmployeeOpen} onOpenChange={setAddEmployeeOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
                <DialogDescription>Create a new employee profile and add them to the directory</DialogDescription>
              </DialogHeader>
              <form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full rounded-md border px-3 py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@company.com"
                      className="w-full rounded-md border px-3 py-2"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Role *</label>
                    <input
                      type="text"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      placeholder="e.g., Maintenance Technician"
                      className="w-full rounded-md border px-3 py-2"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Company</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g., TaskFlow"
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Department *</label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                      required
                    >
                      <option value="">Select department</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Cleaning">Cleaning</option>
                      <option value="Field Operations">Field Operations</option>
                      <option value="Landscaping">Landscaping</option>
                      <option value="Security">Security</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Pay Rate</label>
                    <input
                      type="text"
                      value={formData.payRate}
                      onChange={(e) => setFormData({ ...formData, payRate: e.target.value })}
                      placeholder="$25/hr"
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Hire Date</label>
                    <input
                      type="date"
                      value={formData.hireDate}
                      onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                      className="w-full rounded-md border px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as Employee["status"] })}
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="on-leave">On Leave</option>
                    </select>
                  </div>
                </div>
              </form>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setAddEmployeeOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddEmployee}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Employee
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
                  placeholder="Search employees..."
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
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="on-leave">On Leave</SelectItem>
                </SelectContent>
              </Select>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {roles.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={companyFilter} onValueChange={setCompanyFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Company" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Companies</SelectItem>
                  {companies.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Employees Table */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Employees ({filteredEmployees.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Pay Rate</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Hire Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((employee) => (
                    <TableRow key={employee.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                              {employee.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{employee.name}</p>
                            <p className="text-xs text-muted-foreground">{employee.id}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">{employee.email}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">{employee.phone}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{employee.role}</TableCell>
                      <TableCell>{employee.department}</TableCell>
                      <TableCell className="font-medium">{employee.payRate}</TableCell>
                      <TableCell>
                        <Badge className={statusClasses[employee.status]} variant="secondary">
                          {employee.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{employee.hireDate}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewProfile(employee)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditEmployee(employee)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Employee
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleShift(employee)}>
                              <CalendarClock className="mr-2 h-4 w-4" />
                              Shift
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeactivateConfirm(employee)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              {employee.status === "inactive" ? "Activate" : "Deactivate"}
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

      <Dialog open={viewProfileOpen} onOpenChange={setViewProfileOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Employee Profile</DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4 border-b pb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {selectedEmployee.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-semibold">{selectedEmployee.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedEmployee.id}</p>
                  </div>
                </div>
                <Badge className={statusClasses[selectedEmployee.status]} variant="secondary">
                  {selectedEmployee.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>{selectedEmployee.email}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Phone</label>
                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{selectedEmployee.phone}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Role</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedEmployee.role}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Department</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedEmployee.department}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Pay Rate</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedEmployee.payRate}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Hire Date</label>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedEmployee.hireDate}</p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium">Shift</label>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedEmployee.shift ? selectedEmployee.shift : "—"}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewProfileOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editEmployeeOpen} onOpenChange={setEditEmployeeOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogDescription>Update employee information and save changes</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email *</label>
                  <input
                    type="email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    type="tel"
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Role *</label>
                  <input
                    type="text"
                    value={editFormData.role}
                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Department *</label>
                  <input
                    type="text"
                    value={editFormData.department}
                    onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Company</label>
                  <input
                    type="text"
                    value={editFormData.company}
                    onChange={(e) => setEditFormData({ ...editFormData, company: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Pay Rate</label>
                  <input
                    type="text"
                    value={editFormData.payRate}
                    onChange={(e) => setEditFormData({ ...editFormData, payRate: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Hire Date</label>
                  <input
                    type="date"
                    value={editFormData.hireDate}
                    onChange={(e) => setEditFormData({ ...editFormData, hireDate: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, status: e.target.value as Employee["status"] })
                    }
                    className="w-full rounded-md border px-3 py-2"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on-leave">On Leave</option>
                  </select>
                </div>
              </div>
            </form>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditEmployeeOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveEditEmployee} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={shiftOpen} onOpenChange={setShiftOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Shift</DialogTitle>
            <DialogDescription>Set shift for the selected employee</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="rounded-md border p-3">
                <p className="text-sm font-medium">Employee</p>
                <p className="text-sm text-muted-foreground mt-1">{selectedEmployee.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Shift</label>
                <input
                  type="text"
                  value={shiftFormData.shift}
                  onChange={(e) => setShiftFormData({ shift: e.target.value })}
                  placeholder="e.g., Morning (9am - 5pm)"
                  className="w-full rounded-md border px-3 py-2"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShiftOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveShift} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deactivateConfirmOpen} onOpenChange={setDeactivateConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">
              {selectedEmployee?.status === "inactive" ? "Activate Employee" : "Deactivate Employee"}
            </DialogTitle>
            <DialogDescription>
              {selectedEmployee?.status === "inactive"
                ? "This employee will be marked as active again."
                : "This employee will be marked as inactive. You can activate them again later."}
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p className="font-medium">{selectedEmployee.name}</p>
              <p className="text-muted-foreground">{selectedEmployee.id}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeactivateConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmToggleActive}>
              {selectedEmployee?.status === "inactive" ? "Activate" : "Deactivate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Employees;
