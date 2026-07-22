export type GiftDataErrorCode =
  | "configuration"
  | "query_failed"
  | "invalid_data";

export class GiftDataError extends Error {
  constructor(
    public readonly code: GiftDataErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "GiftDataError";
  }
}
