import type { MockHandler } from "./types";

export const defaultMocks: MockHandler[] = [
  {
    method: "GET",
    match: () => true,
    handler: async (path) => {
      console.warn(`[mock] No handler for ${path}, returning empty object`);
      return {};
    },
  },
];
