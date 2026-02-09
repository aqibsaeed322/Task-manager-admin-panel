import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { clearAuthState } from "@/lib/auth";
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  UserCircle,
  Wrench,
  Car,
  MapPin,
  Calendar,
  Clock,
  MessageSquare,
  UserX,
  ClipboardList,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Settings,
  LogOut,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  open?: boolean;
  onClose?: () => void;
}

const menuItems: { icon: any; label: string; path: string }[] = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: Users, label: "User Management", path: "/users" },
  { icon: CheckSquare, label: "Task Management", path: "/tasks" },
  { icon: UserCircle, label: "Employee Directory", path: "/employees" },
  { icon: Wrench, label: "Appliances", path: "/appliances" },
  { icon: Car, label: "Vehicles", path: "/vehicles" },
  { icon: MapPin, label: "Locations", path: "/locations" },
  { icon: Calendar, label: "Scheduling", path: "/scheduling" },
  { icon: Clock, label: "Time Tracking", path: "/time-tracking" },
  { icon: MessageSquare, label: "Messaging", path: "/messaging" },
  { icon: UserX, label: "Do Not Hire", path: "/do-not-hire" },
  { icon: ClipboardList, label: "Onboarding", path: "/onboarding" },
  { icon: BarChart3, label: "Reports", path: "/reports" },
];

const bottomItems: { icon: any; label: string; path: string }[] = [
  { icon: Settings, label: "Settings", path: "/settings" },
];

export function Sidebar({ collapsed, onToggle, open = false, onClose }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const NavItem = ({ icon: Icon, label, path }: { icon: any; label: string; path: string }) => {
    const isActive = location.pathname === path;
    
    const content = (
      <Link
        to={path}
        onClick={() => {
          if (onClose) onClose();
        }}
        className={cn(
          "sidebar-item",
          isActive && "sidebar-item-active"
        )}
      >
        <Icon className="h-5 w-5 flex-shrink-0" />
        {!collapsed && <span className="truncate">{label}</span>}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            {content}
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-primary text-primary-foreground">
            {label}
          </TooltipContent>
        </Tooltip>
      );
    }

    return content;
  };

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => onClose?.()}
          className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen bg-sidebar flex flex-col transition-all duration-300 z-50",
          collapsed ? "w-20" : "w-64",
          "-translate-x-full md:translate-x-0",
          open && "translate-x-0"
        )}
      >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <CheckSquare className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            <span className="font-semibold text-sidebar-foreground">TaskFlow</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="h-8 w-8 rounded-lg bg-sidebar-accent flex items-center justify-center text-sidebar-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <NavItem key={item.path} icon={item.icon} label={item.label} path={item.path} />
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="p-3 space-y-1 border-t border-sidebar-border">
        {bottomItems.map((item) => (
          <NavItem key={item.path} icon={item.icon} label={item.label} path={item.path} />
        ))}
        <button
          onClick={() => {
            clearAuthState();
            navigate("/login", { replace: true });
          }}
          className="sidebar-item w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
      </aside>
    </>
  );
}
