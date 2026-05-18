// @ts-nocheck
const DEFAULT_ASSET_CODE_PREFIX = "FA";
const DEFAULT_ASSET_CODE_PADDING = 3;

export function generateNextAssetCode(existingCodes = []) {
  const nextNumber =
    existingCodes
      .map((code) => {
        const match = String(code || "")
          .trim()
          .match(/^FA-(\d+)$/i);

        return match ? Number(match[1]) : 0;
      })
      .reduce((max, value) => Math.max(max, value), 0) + 1;

  return `${DEFAULT_ASSET_CODE_PREFIX}-${String(nextNumber).padStart(
    DEFAULT_ASSET_CODE_PADDING,
    "0"
  )}`;
}
