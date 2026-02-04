import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const AUTH_STORAGE_KEY = "taskflow_auth";

const DUMMY_CREDENTIALS: { username: string; password: string } = {
  username: "admin",
  password: "admin123",
};

type AuthState = {
  isAuthenticated: boolean;
  user?: {
    name: string;
    role: string;
  };
};

function setAuthState(next: AuthState) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
}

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

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = useMemo(() => {
    const state = location.state as { from?: { pathname?: string } } | null;
    return state?.from?.pathname ?? "/";
  }, [location.state]);

  const [formData, setFormData] = useState<{ username: string; password: string }>({
    username: DUMMY_CREDENTIALS.username,
    password: DUMMY_CREDENTIALS.password,
  });

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const onLogin = () => {
    if (!formData.username || !formData.password) return;

    if (
      formData.username !== DUMMY_CREDENTIALS.username ||
      formData.password !== DUMMY_CREDENTIALS.password
    ) {
      setError("Invalid username or password");
      return;
    }

    setError(null);

    setAuthState({
      isAuthenticated: true,
      user: {
        name: formData.username,
        role: "Administrator",
      },
    });

    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md shadow-soft">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Sign in to continue to TaskFlow</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Username</label>
            <Input
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="admin"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <Input
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            onClick={onLogin}
          >
            Login
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
