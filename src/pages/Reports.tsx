import { useMemo } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LineChart,
  Line,
} from "recharts";

type Employee = {
  id: string;
  status: "active" | "inactive" | "on-leave";
};

type Vehicle = {
  id: string;
  status: "active" | "maintenance" | "inactive";
};

type Location = {
  id: string;
  type: "commercial" | "residential" | "industrial";
  status: "active" | "inactive";
  tasksCount: number;
};

type OnboardingEmployee = {
  id: string;
  status: "pending" | "in-progress" | "completed" | "needs-review";
  startDate: string;
};

type NotificationItem = {
  id: string;
  createdAt: string;
};

function safeReadArray<T>(key: string): T[] {
  const saved = localStorage.getItem(key);
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved) as unknown;
    if (Array.isArray(parsed)) return parsed as T[];
  } catch {
    // ignore
  }
  return [];
}

const pieColors = ["#22c55e", "#f59e0b", "#94a3b8", "#ef4444", "#3b82f6"]; 

function lastNDaysLabels(n: number) {
  const labels: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    labels.push(d.toISOString().split("T")[0]);
  }
  return labels;
}

export default function Reports() {
  const employees = safeReadArray<Employee>("employees");
  const vehicles = safeReadArray<Vehicle>("vehicles");
  const locations = safeReadArray<Location>("locations");
  const onboarding = safeReadArray<OnboardingEmployee>("onboarding_employees");
  const notifications = safeReadArray<NotificationItem>("notifications");

  const metrics = useMemo(() => {
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter((e) => e.status === "active").length;
    const inactiveEmployees = employees.filter((e) => e.status === "inactive").length;

    const totalVehicles = vehicles.length;
    const activeVehicles = vehicles.filter((v) => v.status === "active").length;
    const maintenanceVehicles = vehicles.filter((v) => v.status === "maintenance").length;

    const totalLocations = locations.length;
    const activeLocations = locations.filter((l) => l.status === "active").length;
    const totalActiveTasksFromLocations = locations.reduce((sum, l) => sum + (l.tasksCount || 0), 0);

    const onboardingInProgress = onboarding.filter((o) => o.status === "in-progress").length;
    const onboardingNeedsReview = onboarding.filter((o) => o.status === "needs-review").length;

    return {
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
      totalVehicles,
      activeVehicles,
      maintenanceVehicles,
      totalLocations,
      activeLocations,
      totalActiveTasksFromLocations,
      onboardingInProgress,
      onboardingNeedsReview,
    };
  }, [employees, vehicles, locations, onboarding]);

  const vehiclesStatusData = useMemo(() => {
    const map: Record<string, number> = { active: 0, maintenance: 0, inactive: 0 };
    for (const v of vehicles) map[v.status] = (map[v.status] ?? 0) + 1;
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [vehicles]);

  const locationsTypeData = useMemo(() => {
    const map: Record<string, number> = { commercial: 0, residential: 0, industrial: 0 };
    for (const l of locations) map[l.type] = (map[l.type] ?? 0) + 1;
    return Object.entries(map).map(([type, count]) => ({ type, count }));
  }, [locations]);

  const onboardingStatusData = useMemo(() => {
    const map: Record<string, number> = {
      pending: 0,
      "in-progress": 0,
      "needs-review": 0,
      completed: 0,
    };
    for (const o of onboarding) map[o.status] = (map[o.status] ?? 0) + 1;
    return Object.entries(map).map(([status, count]) => ({ status, count }));
  }, [onboarding]);

  const notificationsTrend = useMemo(() => {
    const labels = lastNDaysLabels(7);
    const map: Map<string, number> = new Map(labels.map((d): [string, number] => [d, 0]));
    for (const n of notifications) {
      if (map.has(n.createdAt)) map.set(n.createdAt, (map.get(n.createdAt) ?? 0) + 1);
    }
    return labels.map((d) => ({ date: d.slice(5), count: map.get(d) ?? 0 }));
  }, [notifications]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Reports</h1>
            <p className="text-muted-foreground mt-1">
              Analytics summary based on your locally saved module data.
            </p>
          </div>
          <Badge variant="secondary">LocalStorage</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Employees</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold">{metrics.totalEmployees}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">Active: {metrics.activeEmployees}</p>
                  <p className="text-sm text-muted-foreground">Inactive: {metrics.inactiveEmployees}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Locations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold">{metrics.totalLocations}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">Active: {metrics.activeLocations}</p>
                  <p className="text-sm text-muted-foreground">Tasks: {metrics.totalActiveTasksFromLocations}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Vehicles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold">{metrics.totalVehicles}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">Active: {metrics.activeVehicles}</p>
                  <p className="text-sm text-muted-foreground">Maint: {metrics.maintenanceVehicles}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Onboarding</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold">{onboarding.length}</p>
                  <p className="text-xs text-muted-foreground">Total records</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">In Progress: {metrics.onboardingInProgress}</p>
                  <p className="text-sm text-muted-foreground">Review: {metrics.onboardingNeedsReview}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Vehicles by Status</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={vehiclesStatusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
                    {vehiclesStatusData.map((_, index) => (
                      <Cell key={index} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Locations by Type</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locationsTypeData} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Onboarding Status</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={onboardingStatusData} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#22c55e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Notifications (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={notificationsTrend} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#f59e0b" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              These charts are generated from your locally stored module data. As you add/edit employees,
              vehicles, locations, onboarding and notifications, the reports will reflect those changes.
            </p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
