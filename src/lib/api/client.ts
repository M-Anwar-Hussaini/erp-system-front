import { mockRouter } from "@/mocks";
import { ApiError } from "./types";
import { getBaseUrl, shouldUseMock } from "./config";

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  if (shouldUseMock()) {
    return mockRouter.resolve<T>(path, init);
  }

  const url = `${getBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    throw new ApiError(res.status, await res.text());
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}
