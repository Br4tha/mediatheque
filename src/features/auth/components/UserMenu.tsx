import { Link, useNavigate } from "react-router";
import { Button } from "@/shared/ui/button";
import { useAuthStore } from "../store";

export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  if (!user) {
    return (
      <Link
        to="/login"
        className="bg-primary text-primary-foreground rounded-full px-3.5 py-1.5 text-sm font-medium shadow-sm transition hover:opacity-90"
      >
        Se connecter
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground hidden text-sm sm:inline">{user.name}</span>
      <Button
        variant="ghost"
        size="sm"
        onClick={async () => {
          // D'abord quitter la page (peut-être privée), PUIS vider la session :
          // sinon RequireAuth redirigerait vers /login avant notre navigation.
          // flushSync : la navigation est appliquée tout de suite (pas dans une transition).
          await navigate("/catalogue", { flushSync: true });
          logout();
        }}
      >
        Se déconnecter
      </Button>
    </div>
  );
}
