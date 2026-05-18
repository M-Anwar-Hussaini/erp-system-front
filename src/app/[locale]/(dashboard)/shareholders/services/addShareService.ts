// @ts-nocheck
// addShareService.js
// Purpose: Service for all add-share related API calls for shareholders.
// Handles: add new share (investment) for a shareholder.
// All API logic is separated from UI.

// Add new share for a shareholder (mock for now)
export async function addShare({ shareholderId, capital, fundSourceId, percent, date }) {
  // API: POST /api/shareholders/{id}/add-share
  // Body: { capital, fundSourceId, percent, date }
  // For now, just simulate success
  await new Promise((r) => setTimeout(r, 700));
  return { success: true };
}
