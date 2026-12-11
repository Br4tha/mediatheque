import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";

export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <Panel title="Page introuvable">
        <p>{String(error.data)}</p>
        <Link to="/catalogue" className="text-primary w-fit underline-offset-4 hover:underline">
          Retour au catalogue
        </Link>
      </Panel>
    );
  }

  const message = error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
  return <ErrorView message={message} />;
}
