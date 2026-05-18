import type { MockHandler } from "./types";

function generateMockTransactions(
  accountId: string,
  count = 57,
  openingBalance = 10000,
) {
  const txs: Record<string, unknown>[] = [];
  let balance = openingBalance;
  for (let i = 1; i <= count; i++) {
    const debit = i % 3 === 0 ? Math.round(200 + (i % 5) * 30) : 0;
    const credit = i % 3 !== 0 ? Math.round(100 + (i % 4) * 25) : 0;
    balance = balance + debit - credit;
    txs.push({
      id: `${accountId}-tx-${i}`,
      date: new Date(2024, i % 12, (i % 27) + 1).toISOString().slice(0, 10),
      description: `Mock Transaction ${i}`,
      debit,
      credit,
      runningBalance: balance,
      matched: false,
      matchedGroupId: null,
      status: "unmatched",
    });
  }
  return txs;
}

export const reconciliationMocks: MockHandler[] = [
  {
    method: "GET",
    match: (path) => path.includes("/reconciliation/accounts"),
    handler: async () => [
      { id: "bank-1", name: "Bank - Account 1" },
      { id: "bank-2", name: "Bank - Account 2" },
    ],
  },
  {
    method: "GET",
    match: (path) => path.includes("/reconciliation/transactions"),
    handler: async (path) => {
      const url = new URL(path, "http://local");
      const accountId = url.searchParams.get("accountId") ?? "bank-1";
      const page = Number(url.searchParams.get("page") ?? 1);
      const pageSize = Number(url.searchParams.get("pageSize") ?? 10);
      const all = generateMockTransactions(accountId);
      const start = (page - 1) * pageSize;
      return { data: all.slice(start, start + pageSize), total: all.length };
    },
  },
  {
    method: "POST",
    match: (path) => path.includes("/reconciliation"),
    handler: async (_path, init) => {
      const body = init?.body ? JSON.parse(String(init.body)) : {};
      return { id: `recon-${Date.now()}`, ...body };
    },
  },
  {
    method: "PUT",
    match: (path) => path.includes("/reconciliation"),
    handler: async (_path, init) => {
      const body = init?.body ? JSON.parse(String(init.body)) : {};
      return { id: `match-${Date.now()}`, ...body };
    },
  },
];
