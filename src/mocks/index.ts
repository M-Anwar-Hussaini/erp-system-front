import type { MockHandler } from "./types";
import { reconciliationMocks } from "./reconciliation";
import { currencyMocks } from "./currency";
import { defaultMocks } from "./default";

const handlers: MockHandler[] = [
  ...reconciliationMocks,
  ...currencyMocks,
  ...defaultMocks,
];

export const mockRouter = {
  async resolve<T>(path: string, init?: RequestInit): Promise<T> {
    const method = init?.method ?? "GET";
    const handler = handlers.find(
      (h) => h.method === method && h.match(path),
    );
    if (!handler) {
      return defaultMocks[0]!.handler(path, init) as Promise<T>;
    }
    return handler.handler(path, init) as Promise<T>;
  },
};
