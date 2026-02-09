import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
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
  CheckCircle2,
  Clock,
  FileText,
  AlertCircle,
} from "lucide-react";

interface OnboardingEmployee {
  id: string;
  name: string;
  initials: string;
  email: string;
  startDate: string;
  progress: number;
  status: "pending" | "in-progress" | "completed" | "needs-review";
  approvalStatus: "pending" | "approved" | "rejected";
  w4FileName?: string;
  i9FileName?: string;
  signatureFileName?: string;
  generatedPdfFileName?: string;
  completedSteps: string[];
  pendingSteps: string[];
}

const onboardingEmployees: OnboardingEmployee[] = [
  {
    id: "ONB-001",
    name: "New Employee A",
    initials: "NA",
    email: "new.a@company.com",
    startDate: "2024-01-20",
    progress: 100,
    status: "completed",
    approvalStatus: "approved",
    w4FileName: "w4_onb_001.pdf",
    i9FileName: "i9_onb_001.pdf",
    signatureFileName: "signature_onb_001.png",
    generatedPdfFileName: "onboarding_packet_onb_001.pdf",
    completedSteps: ["Personal Info", "W-4 Form", "I-9 Form", "Direct Deposit", "Handbook"],
    pendingSteps: [],
  },
  {
    id: "ONB-002",
    name: "New Employee B",
    initials: "NB",
    email: "new.b@company.com",
    startDate: "2024-01-22",
    progress: 60,
    status: "in-progress",
    approvalStatus: "pending",
    w4FileName: "w4_onb_002.pdf",
    i9FileName: "i9_onb_002.pdf",
    signatureFileName: "",
    generatedPdfFileName: "",
    completedSteps: ["Personal Info", "W-4 Form", "I-9 Form"],
    pendingSteps: ["Direct Deposit", "Handbook"],
  },
  {
    id: "ONB-003",
    name: "New Employee C",
    initials: "NC",
    email: "new.c@company.com",
    startDate: "2024-01-25",
    progress: 40,
    status: "needs-review",
    approvalStatus: "pending",
    w4FileName: "w4_onb_003.pdf",
    i9FileName: "",
    signatureFileName: "",
    generatedPdfFileName: "",
    completedSteps: ["Personal Info", "W-4 Form"],
    pendingSteps: ["I-9 Form", "Direct Deposit", "Handbook"],
  },
  {
    id: "ONB-004",
    name: "New Employee D",
    initials: "ND",
    email: "new.d@company.com",
    startDate: "2024-01-28",
    progress: 0,
    status: "pending",
    approvalStatus: "pending",
    w4FileName: "",
    i9FileName: "",
    signatureFileName: "",
    generatedPdfFileName: "",
    completedSteps: [],
    pendingSteps: ["Personal Info", "W-4 Form", "I-9 Form", "Direct Deposit", "Handbook"],
  },
];

const statusClasses = {
  pending: "bg-muted text-muted-foreground",
  "in-progress": "bg-info/10 text-info",
  completed: "bg-success/10 text-success",
  "needs-review": "bg-warning/10 text-warning",
};

const statusLabels = {
  pending: "Not Started",
  "in-progress": "In Progress",
  completed: "Completed",
  "needs-review": "Needs Review",
};

const approvalClasses = {
  pending: "bg-muted text-muted-foreground",
  approved: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
};

const ONBOARDING_STORAGE_KEY = "onboarding_employees";

const allSteps = ["Personal Info", "W-4 Form", "I-9 Form", "Direct Deposit", "Handbook"];

const Onboarding = () => {
  const [startOnboardingOpen, setStartOnboardingOpen] = useState(false);
  const [viewDetailsOpen, setViewDetailsOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<OnboardingEmployee | null>(null);
  const [onboardingList, setOnboardingList] = useState<OnboardingEmployee[]>(() => {
    const saved = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!saved) return onboardingEmployees;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as OnboardingEmployee[];
    } catch {
      // ignore
    }
    return onboardingEmployees;
  });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    startDate: "",
    status: "pending" as OnboardingEmployee["status"],
    w4FileName: "",
    i9FileName: "",
    signatureFileName: "",
    generatedPdfFileName: "",
  });

  useEffect(() => {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(onboardingList));
  }, [onboardingList]);

  const summary = useMemo(() => {
    return {
      pending: onboardingList.filter((e) => e.status === "pending").length,
      inProgress: onboardingList.filter((e) => e.status === "in-progress").length,
      needsReview: onboardingList.filter((e) => e.status === "needs-review").length,
      completed: onboardingList.filter((e) => e.status === "completed").length,
    };
  }, [onboardingList]);

  const handleStartOnboarding = () => {
    if (!formData.name || !formData.email || !formData.startDate) return;

    const initials = formData.name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    const isCompleted = formData.status === "completed";
    const isPending = formData.status === "pending";

    const next: OnboardingEmployee = {
      id: `ONB-${Date.now().toString().slice(-6)}`,
      name: formData.name,
      initials,
      email: formData.email,
      startDate: formData.startDate,
      progress: isCompleted ? 100 : 0,
      status: formData.status,
      approvalStatus: "pending",
      w4FileName: formData.w4FileName || "",
      i9FileName: formData.i9FileName || "",
      signatureFileName: formData.signatureFileName || "",
      generatedPdfFileName: formData.generatedPdfFileName || "",
      completedSteps: isCompleted ? [...allSteps] : [],
      pendingSteps: isCompleted ? [] : isPending ? [...allSteps] : [...allSteps],
    };

    setOnboardingList((prev) => [next, ...prev]);
    setStartOnboardingOpen(false);
    setFormData({
      name: "",
      email: "",
      startDate: "",
      status: "pending",
      w4FileName: "",
      i9FileName: "",
      signatureFileName: "",
      generatedPdfFileName: "",
    });
  };

  const setApproval = (id: string, approvalStatus: OnboardingEmployee["approvalStatus"]) => {
    setOnboardingList((prev) =>
      prev.map((e) => (e.id === id ? { ...e, approvalStatus } : e))
    );
    setSelectedEmployee((prev) => (prev && prev.id === id ? { ...prev, approvalStatus } : prev));
  };

  const handleViewDetails = (employee: OnboardingEmployee) => {
    setSelectedEmployee(employee);
    setViewDetailsOpen(true);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Employee Onboarding</h1>
            <p className="text-muted-foreground mt-1">
              Track and manage new employee onboarding progress.
            </p>
          </div>
          <Dialog open={startOnboardingOpen} onOpenChange={setStartOnboardingOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Start Onboarding
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Start Onboarding</DialogTitle>
                <DialogDescription>Create a new onboarding record for an employee</DialogDescription>
              </DialogHeader>

              <form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Employee Name *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email *</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@company.com"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Start Date *</label>
                    <Input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value as OnboardingEmployee["status"] })
                      }
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="pending">Not Started</option>
                      <option value="in-progress">In Progress</option>
                      <option value="needs-review">Needs Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">W-4 (File Name)</label>
                    <Input
                      value={formData.w4FileName}
                      onChange={(e) => setFormData({ ...formData, w4FileName: e.target.value })}
                      placeholder="e.g., w4.pdf"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">I-9 (File Name)</label>
                    <Input
                      value={formData.i9FileName}
                      onChange={(e) => setFormData({ ...formData, i9FileName: e.target.value })}
                      placeholder="e.g., i9.pdf"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Signature (File Name)</label>
                    <Input
                      value={formData.signatureFileName}
                      onChange={(e) => setFormData({ ...formData, signatureFileName: e.target.value })}
                      placeholder="e.g., signature.png"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Generated PDF (File Name)</label>
                    <Input
                      value={formData.generatedPdfFileName}
                      onChange={(e) =>
                        setFormData({ ...formData, generatedPdfFileName: e.target.value })
                      }
                      placeholder="e.g., onboarding_packet.pdf"
                    />
                  </div>
                </div>
              </form>

              <DialogFooter>
                <Button variant="outline" onClick={() => setStartOnboardingOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleStartOnboarding}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Start
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                  <Clock className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">
                    {summary.pending}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-info/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-info" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                  <p className="text-2xl font-bold">
                    {summary.inProgress}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Needs Review</p>
                  <p className="text-2xl font-bold">
                    {summary.needsReview}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold">
                    {summary.completed}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Onboarding List */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Active Onboarding</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {onboardingList.map((employee) => (
              <div
                key={employee.id}
                className="p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {employee.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{employee.name}</h4>
                          <Badge className={statusClasses[employee.status]} variant="secondary">
                            {statusLabels[employee.status]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{employee.email}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Start Date: {employee.startDate}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full sm:w-auto"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleViewDetails(employee);
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{employee.progress}%</span>
                      </div>
                      <Progress value={employee.progress} className="h-2" />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {employee.completedSteps.map((step) => (
                        <Badge
                          key={step}
                          variant="secondary"
                          className="bg-success/10 text-success"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          {step}
                        </Badge>
                      ))}
                      {employee.pendingSteps.map((step) => (
                        <Badge key={step} variant="secondary" className="bg-muted text-muted-foreground">
                          <Clock className="h-3 w-3 mr-1" />
                          {step}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Dialog open={viewDetailsOpen} onOpenChange={setViewDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Onboarding Details</DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="pb-4 border-b">
                <div className="flex items-center gap-2">
                  <p className="text-xl font-semibold">{selectedEmployee.name}</p>
                  <Badge className={statusClasses[selectedEmployee.status]} variant="secondary">
                    {statusLabels[selectedEmployee.status]}
                  </Badge>
                  <Badge className={approvalClasses[selectedEmployee.approvalStatus]} variant="secondary">
                    {selectedEmployee.approvalStatus}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{selectedEmployee.email}</p>
                <p className="text-xs text-muted-foreground mt-1">Start Date: {selectedEmployee.startDate}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">W-4 (File)</label>
                  <p className="mt-1 text-sm text-muted-foreground break-all">
                    {selectedEmployee.w4FileName ? selectedEmployee.w4FileName : "—"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">I-9 (File)</label>
                  <p className="mt-1 text-sm text-muted-foreground break-all">
                    {selectedEmployee.i9FileName ? selectedEmployee.i9FileName : "—"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Signature (File)</label>
                  <p className="mt-1 text-sm text-muted-foreground break-all">
                    {selectedEmployee.signatureFileName ? selectedEmployee.signatureFileName : "—"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Generated PDF (File)</label>
                  <p className="mt-1 text-sm text-muted-foreground break-all">
                    {selectedEmployee.generatedPdfFileName ? selectedEmployee.generatedPdfFileName : "—"}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{selectedEmployee.progress}%</span>
                </div>
                <Progress value={selectedEmployee.progress} className="h-2" />
              </div>

              <div>
                <label className="text-sm font-medium">Completed Steps</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedEmployee.completedSteps.length === 0 ? (
                    <p className="text-sm text-muted-foreground">—</p>
                  ) : (
                    selectedEmployee.completedSteps.map((step) => (
                      <Badge
                        key={step}
                        variant="secondary"
                        className="bg-success/10 text-success"
                      >
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {step}
                      </Badge>
                    ))
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Pending Steps</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedEmployee.pendingSteps.length === 0 ? (
                    <p className="text-sm text-muted-foreground">—</p>
                  ) : (
                    selectedEmployee.pendingSteps.map((step) => (
                      <Badge key={step} variant="secondary" className="bg-muted text-muted-foreground">
                        <Clock className="h-3 w-3 mr-1" />
                        {step}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            {selectedEmployee && (
              <div className="flex flex-col sm:flex-row gap-2 w-full">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => setApproval(selectedEmployee.id, "rejected")}
                >
                  Reject
                </Button>
                <Button
                  className="w-full sm:w-auto bg-success hover:bg-success/90 text-success-foreground"
                  onClick={() => setApproval(selectedEmployee.id, "approved")}
                >
                  Approve
                </Button>
                <Button className="w-full sm:w-auto" onClick={() => setViewDetailsOpen(false)}>
                  Close
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Onboarding;
