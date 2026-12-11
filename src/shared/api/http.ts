// Le SEUL fichier du projet qui appelle fetch.
// Toute réponse est validée par un schéma Zod : ce qui arrive du réseau est une donnée externe.
import { z } from "zod";

const API_URL = import.meta.env.VITE_API_URL;

/** Erreur HTTP : garde le statut (404, 409…) et le code métier renvoyé par le serveur. */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, code: string | undefined) {
    super(code ? `Erreur ${status} (${code})` : `Erreur ${status}`);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

const ErrorBodySchema = z.object({ error: z.string() });

function parseBody(text: string): unknown {
  if (text === "") return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text; // pas du JSON (page d'erreur HTML…) : le schéma la refusera
  }
}

export async function http<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = parseBody(await response.text());

  if (!response.ok) {
    const error = ErrorBodySchema.safeParse(body);
    throw new HttpError(response.status, error.success ? error.data.error : undefined);
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    console.error(z.prettifyError(result.error));
    throw new Error("Réponse inattendue du serveur");
  }
  return result.data;
}
