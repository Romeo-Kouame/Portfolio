// Small helpers shared by the route handlers.

export function jsonError(status: number, error: string, headers?: HeadersInit): Response {
  return Response.json({ error }, { status, headers });
}

/** Parses a JSON body, or returns null when it is missing or malformed. */
export async function readJson<T = Record<string, unknown>>(request: Request): Promise<Partial<T> | null> {
  try {
    const body = await request.json();
    return body && typeof body === 'object' ? (body as Partial<T>) : null;
  } catch {
    return null;
  }
}
