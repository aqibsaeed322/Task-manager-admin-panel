import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Employees from "./pages/Employees";
import Users from "./pages/Users";
import Vehicles from "./pages/Vehicles";
import Locations from "./pages/Locations";
import TimeTracking from "./pages/TimeTracking";
import Onboarding from "./pages/Onboarding";
import Login from "./pages/Login";
import Appliances from "./pages/Appliances";
import Scheduling from "./pages/Scheduling";
import Messaging from "./pages/Messaging";
import DoNotHire from "./pages/DoNotHire";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AUTH_STORAGE_KEY = "taskflow_auth";

function isAuthenticated() {
  const saved = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!saved) return false;
  try {
    const parsed = JSON.parse(saved) as { isAuthenticated?: boolean };
    return Boolean(parsed?.isAuthenticated);
  } catch {
    return false;
  }
}

function RequireAuth({ children }: { children: JSX.Element }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path="/users" element={<RequireAuth><Users /></RequireAuth>} />
          <Route path="/tasks" element={<RequireAuth><Tasks /></RequireAuth>} />
          <Route path="/employees" element={<RequireAuth><Employees /></RequireAuth>} />
          <Route path="/appliances" element={<RequireAuth><Appliances /></RequireAuth>} />
          <Route path="/vehicles" element={<RequireAuth><Vehicles /></RequireAuth>} />
          <Route path="/locations" element={<RequireAuth><Locations /></RequireAuth>} />
          <Route path="/scheduling" element={<RequireAuth><Scheduling /></RequireAuth>} />
          <Route path="/time-tracking" element={<RequireAuth><TimeTracking /></RequireAuth>} />
          <Route path="/messaging" element={<RequireAuth><Messaging /></RequireAuth>} />
          <Route path="/do-not-hire" element={<RequireAuth><DoNotHire /></RequireAuth>} />
          <Route path="/onboarding" element={<RequireAuth><Onboarding /></RequireAuth>} />
          <Route path="/reports" element={<RequireAuth><Reports /></RequireAuth>} />
          <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
