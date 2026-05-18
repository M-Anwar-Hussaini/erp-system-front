export function shouldUseMock(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK !== "false";
}

export function getBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
  return base.endsWith("/") ? base.slice(0, -1) : base;
}

export function getDefaultLocale(): string {
  return process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "en";
}
