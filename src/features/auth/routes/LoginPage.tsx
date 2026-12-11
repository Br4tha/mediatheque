import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useNavigate, useSearchParams } from "react-router";
import { z } from "zod";
import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/Field";
import { Panel } from "@/shared/ui/Panel";
import { login } from "../api";
import { safeRedirect } from "../redirect";
import { useAuthStore } from "../store";

type LoginState = { error: string | null; email: string };

const LoginFormSchema = z.object({ email: z.string(), password: z.string() });

/** useFormStatus lit l'état du <form> PARENT : il doit être appelé dans un composant enfant. */
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Connexion…" : "Se connecter"}
    </Button>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = safeRedirect(params.get("redirect"));
  const storeLogin = useAuthStore((state) => state.login);

  const [state, formAction] = useActionState(
    async (_previous: LoginState, formData: FormData): Promise<LoginState> => {
      const { email, password } = LoginFormSchema.parse(Object.fromEntries(formData));
      try {
        const user = await login(email, password);
        storeLogin(user);
        void navigate(redirect, { replace: true });
        return { error: null, email };
      } catch (error) {
        if (error instanceof HttpError && error.status === 401) {
          return { error: "E-mail ou mot de passe incorrect.", email };
        }
        return { error: "La connexion a échoué, réessayez.", email };
      }
    },
    { error: null, email: "" },
  );

  return (
    <Panel title="Connexion">
      <form action={formAction} className="glass grid max-w-sm gap-4 rounded-2xl p-6">
        {/* React réinitialise le formulaire après l'action : defaultValue restaure l'e-mail. */}
        <Field label="E-mail" name="email" type="email" autoComplete="email" required defaultValue={state.email} />
        <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
        {state.error && (
          <p role="alert" className="text-destructive text-sm">
            {state.error}
          </p>
        )}
        <SubmitButton />
      </form>
    </Panel>
  );
}
