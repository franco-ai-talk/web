import type { CreateFlagInput, FeatureFlag, UpdateFlagInput } from "./types";

export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "https://flags-api.localhost";
}

async function parseResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) {
        message = body.error;
      }
    } catch {
      // Ignore non-JSON error payloads
    }
    throw new Error(message);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export async function listFlags(): Promise<FeatureFlag[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/flags`, { cache: "no-store" });
  const data = await parseResponse<{ flags: FeatureFlag[] }>(res);
  return data.flags;
}

export async function createFlag(input: CreateFlagInput): Promise<FeatureFlag> {
  const res = await fetch(`${getApiBaseUrl()}/api/flags`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseResponse<{ flag: FeatureFlag }>(res);
  return data.flag;
}

export async function updateFlag(id: string, patch: UpdateFlagInput): Promise<FeatureFlag> {
  const res = await fetch(`${getApiBaseUrl()}/api/flags/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const data = await parseResponse<{ flag: FeatureFlag }>(res);
  return data.flag;
}

export async function deleteFlag(id: string): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/flags/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  await parseResponse<void>(res);
}
