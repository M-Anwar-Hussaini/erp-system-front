// @ts-nocheck
// reduceShareService.js
// Purpose: Service for all reduce-share related API calls for shareholders.
// Handles: reduce share (withdrawal) for a shareholder.
// All API logic is separated from UI.

// Reduce share for a shareholder (mock for now)
export async function reduceShare({ shareholderId, reductionCapital, fundSourceId, percent, date }) {
  // API: POST /api/shareholders/{id}/reduce-share
  // Body: { reductionCapital, fundSourceId, percent, date }
  // For now, just simulate success
  await new Promise((r) => setTimeout(r, 700));
  return { success: true };
}