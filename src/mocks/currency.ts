import type { MockHandler } from "./types";

export const currencyMocks: MockHandler[] = [
  {
    method: "GET",
    match: (path) => path.includes("/currency") || path.includes("/currencies"),
    handler: async () => ({
      currencies: [
        { id: 1, code: "AFN", name: "Afghani", rate: 1 },
        { id: 2, code: "USD", name: "US Dollar", rate: 70 },
      ],
    }),
  },
];
