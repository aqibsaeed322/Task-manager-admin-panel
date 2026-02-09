import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getAuthState, setAuthState } from "@/lib/auth";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = useMemo(() => {
    const state = location.state as { from?: { pathname?: string } } | null;
    return state?.from?.pathname ?? "/";
  }, [location.state]);

  const [formData, setFormData] = useState<{ username: string; password: string }>({
    username: ADMIN_USERNAME,
    password: ADMIN_PASSWORD,
  });

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getAuthState().isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const onLogin = () => {
    if (!formData.username || !formData.password) return;

    if (formData.username !== ADMIN_USERNAME || formData.password !== ADMIN_PASSWORD) {
      setError("Invalid username or password");
      return;
    }

    setError(null);

    setAuthState({
      isAuthenticated: true,
      user: {
        name: formData.username,
        role: "admin",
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
