import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Search, Bell } from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  audience: "all" | "employees" | "managers";
  createdAt: string;
}

const MESSAGING_STORAGE_KEY = "notifications";
const CHAT_SETTINGS_KEY = "taskflow_chat_settings";

type ChatSettings = {
  chatEnabled: boolean;
};

function loadChatSettings(): ChatSettings {
  const saved = localStorage.getItem(CHAT_SETTINGS_KEY);
  if (!saved) return { chatEnabled: true };
  try {
    const parsed = JSON.parse(saved) as Partial<ChatSettings>;
    return {
      chatEnabled: parsed.chatEnabled ?? true,
    };
  } catch {
    return { chatEnabled: true };
  }
}

const seedNotifications: NotificationItem[] = [
  {
    id: "NTF-001",
    title: "System Maintenance",
    message: "Scheduled maintenance tonight at 11:00 PM.",
    audience: "all",
    createdAt: "2026-02-03",
  },
];

export default function Messaging() {
  const [searchQuery, setSearchQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [chatSettings, setChatSettings] = useState<ChatSettings>(() => loadChatSettings());

  const [items, setItems] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem(MESSAGING_STORAGE_KEY);
    if (!saved) return seedNotifications;
    try {
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(parsed)) return parsed as NotificationItem[];
    } catch {
      // ignore
    }
    return seedNotifications;
  });

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    audience: "all" as NotificationItem["audience"],
  });

  useEffect(() => {
    localStorage.setItem(MESSAGING_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(CHAT_SETTINGS_KEY, JSON.stringify(chatSettings));
  }, [chatSettings]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((n) => {
      return (
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q) ||
        n.audience.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery]);

  const addNotification = () => {
    if (!formData.title || !formData.message) return;
    const next: NotificationItem = {
      id: `NTF-${Date.now().toString().slice(-6)}`,
      title: formData.title,
      message: formData.message,
      audience: formData.audience,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setItems((prev) => [next, ...prev]);
    setAddOpen(false);
    setFormData({ title: "", message: "", audience: "all" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Messaging & Notifications</h1>
            <p className="text-muted-foreground mt-1">Send system-wide notifications and track logs.</p>
          </div>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                New Notification
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>New Notification</DialogTitle>
                <DialogDescription>Create and send a notification</DialogDescription>
              </DialogHeader>
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title *</label>
                  <input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full rounded-md border px-3 py-2"
                    placeholder="Overdue task reminder"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Message *</label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full rounded-md border px-3 py-2 min-h-24 resize-none"
                    placeholder="Write message..."
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Audience</label>
                    <select
                      value={formData.audience}
                      onChange={(e) =>
                        setFormData({ ...formData, audience: e.target.value as NotificationItem["audience"] })
                      }
                      className="w-full rounded-md border px-3 py-2"
                    >
                      <option value="all">All</option>
                      <option value="employees">Employees</option>
                      <option value="managers">Managers</option>
                    </select>
                  </div>
                </div>
              </form>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={addNotification} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Bell className="h-4 w-4 mr-2" />
                  Send
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Chat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="text-sm font-medium">Enable Chat</p>
                <p className="text-xs text-muted-foreground">UI-only toggle for now</p>
              </div>
              <button
                onClick={() => setChatSettings({ chatEnabled: !chatSettings.chatEnabled })}
                className={
                  "h-8 w-14 rounded-full transition-colors flex items-center px-1 " +
                  (chatSettings.chatEnabled ? "bg-accent" : "bg-muted")
                }
              >
                <span
                  className={
                    "h-6 w-6 rounded-full bg-background shadow transition-transform " +
                    (chatSettings.chatEnabled ? "translate-x-6" : "translate-x-0")
                  }
                />
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardContent className="pt-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search notifications..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Notification Log ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Notification</TableHead>
                    <TableHead>Audience</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((n) => (
                    <TableRow key={n.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div>
                          <p className="font-medium">{n.title}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-xl">{n.message}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{n.audience}</TableCell>
                      <TableCell className="text-muted-foreground">{n.createdAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
