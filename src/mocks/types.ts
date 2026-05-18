export type MockHandler = {
  method: string;
  match: (path: string) => boolean;
  handler: (path: string, init?: RequestInit) => Promise<unknown>;
};
