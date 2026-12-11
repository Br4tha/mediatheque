import { useId, type ComponentProps } from "react";
import { cn } from "cn";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
};

export const inputClassName =
  "h-10 w-full rounded-xl border border-white/70 bg-white/60 px-3 text-sm shadow-xs outline-none backdrop-blur transition placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:bg-white/80 focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:border-white/10 dark:bg-white/5 dark:focus-visible:bg-white/10";

/**
 * Un champ accessible : le label est relié à l'input (useId),
 * et le message d'erreur est annoncé (aria-invalid + aria-describedby).
 */
export function Field({ label, error, className, ...inputProps }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-foreground/80 text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        className={cn(inputClassName, className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
