export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
export const DEMO_USER_ID = "portfolio-demo-user";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const body = await response.json();
  if (!response.ok) {
    const nestedMessage = body?.error?.message;
    const message = Array.isArray(nestedMessage)
      ? nestedMessage.join(", ")
      : nestedMessage ?? body?.message ?? "Request failed";
    throw new Error(message);
  }
  return body as T;
}
