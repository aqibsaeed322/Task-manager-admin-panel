import { AdminLayout } from "@/components/layout/AdminLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentTasksList } from "@/components/dashboard/RecentTasksList";
import { ActiveEmployees } from "@/components/dashboard/ActiveEmployees";
import { TaskCharts } from "@/components/dashboard/TaskCharts";
import { Users, CheckSquare, AlertTriangle, Clock } from "lucide-react";

const Dashboard = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's an overview of your system.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Employees"
            value={48}
            change="+3 this month"
            changeType="positive"
            icon={Users}
            variant="primary"
          />
          <StatCard
            title="Active Tasks"
            value={24}
            change="8 in progress"
            changeType="neutral"
            icon={CheckSquare}
            variant="success"
          />
          <StatCard
            title="Overdue Tasks"
            value={5}
            change="-2 from yesterday"
            changeType="positive"
            icon={AlertTriangle}
            variant="danger"
          />
          <StatCard
            title="Clocked In"
            value={32}
            change="67% of employees"
            changeType="neutral"
            icon={Clock}
            variant="warning"
          />
        </div>

        {/* Charts Section */}
        <TaskCharts />

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentTasksList />
          <ActiveEmployees />
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
