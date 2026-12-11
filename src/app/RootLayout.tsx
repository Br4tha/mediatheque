import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { cn } from "cn";
import { UserMenu, useAuthStore } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle } from "@/features/theme";
import { Spinner } from "@/shared/ui/Spinner";

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    "inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
    isActive
      ? "bg-primary/10 text-primary dark:bg-primary/15"
      : "text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5",
  );
}

export function RootLayout() {
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);

  return (
    <div className="min-h-svh">
      {/* Barre de progression : visible pendant qu'un loader travaille. */}
      <div
        aria-hidden="true"
        className={cn(
          "bg-primary fixed inset-x-0 top-0 z-50 h-0.5 transition-opacity",
          navigation.state === "loading" ? "opacity-100" : "opacity-0",
        )}
      />
      <header className="sticky top-0 z-40 px-4 pt-4">
        <div className="glass mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span
              aria-hidden="true"
              className="from-primary size-7 rounded-lg bg-linear-to-br to-sky-400 shadow-sm ring-1 ring-white/40"
            />
            Médiathèque
          </Link>
          <nav className="flex flex-1 items-center gap-1" aria-label="Navigation principale">
            <NavLink to="/catalogue" className={navLinkClass}>
              Catalogue
            </NavLink>
            {user && (
              <NavLink to="/emprunts" className={navLinkClass}>
                Mes emprunts
                <LoanCount userId={user.id} />
              </NavLink>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Administration
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
