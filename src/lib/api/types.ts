export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: string,
  ) {
    super(`API error ${status}: ${body}`);
    this.name = "ApiError";
  }
}

export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: ApiError };
