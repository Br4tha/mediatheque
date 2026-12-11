import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { UserSchema, type User } from "./api";

type AuthState = {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
};

// Le localStorage est une donnée externe (n'importe qui peut le modifier dans les devtools).
const PersistedAuthSchema = z.object({ user: UserSchema.nullable() });

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    {
      name: "mediatheque-auth",
      partialize: (state) => ({ user: state.user }), // on ne sauvegarde que l'utilisateur
      merge: (persisted, current) => {
        const result = PersistedAuthSchema.safeParse(persisted);
        return result.success ? { ...current, ...result.data } : current; // valeur invalide : ignorée
      },
    },
  ),
);

/** Pour les pages protégées (sous RequireAuth) : l'utilisateur est forcément connecté. */
export function useCurrentUser(): User {
  const user = useAuthStore((state) => state.user);
  if (!user) throw new Error("Cette page exige un utilisateur connecté.");
  return user;
}
