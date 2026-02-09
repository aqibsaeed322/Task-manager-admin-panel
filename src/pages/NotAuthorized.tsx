import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function NotAuthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md shadow-soft">
        <CardHeader>
          <CardTitle>Not Authorized</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            You don&apos;t have permission to access this page.
          </p>
          <Button className="w-full" onClick={() => navigate("/", { replace: true })}>
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
