type SpinnerProps = {
  label?: string;
};

/** Indicateur de chargement, annoncé par les lecteurs d'écran (role="status"). */
export function Spinner({ label = "Chargement…" }: SpinnerProps) {
  return (
    <p role="status" className="text-muted-foreground flex items-center justify-center gap-3 py-12 text-sm">
      <span
        aria-hidden="true"
        className="border-primary/25 border-t-primary size-4 animate-spin rounded-full border-2"
      />
      {label}
    </p>
  );
}
