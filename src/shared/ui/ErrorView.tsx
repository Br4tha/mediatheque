import { Button } from "./button";

type ErrorViewProps = {
  message: string;
  onRetry?: () => void;
};

/** Affiche une erreur (role="alert") et, si on le peut, un bouton pour réessayer. */
export function ErrorView({ message, onRetry }: ErrorViewProps) {
  return (
    <div role="alert" className="glass grid justify-items-start gap-3 rounded-2xl border-l-4 border-l-destructive p-5">
      <p className="text-destructive font-medium">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}
