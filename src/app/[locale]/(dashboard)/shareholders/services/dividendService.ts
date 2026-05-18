// @ts-nocheck
// dividendService.js
// Purpose: Service for all dividend-related API calls for shareholders.
// Handles: get available dividend, pay dividend, get fund sources, get fund source balance.
// All API logic is separated from UI.



// Get available dividend for a shareholder (mock)
export async function getShareholderDividend(shareholderId) {
  // Mock: always return 120,000 AFN after short delay
  await new Promise(r => setTimeout(r, 400))
  return { amount: 120000 }
}

// Pay dividend to shareholder (mock)
export async function payDividend({ shareholderId, amount, fundSourceId, date }) {
  // Mock: always succeed after short delay
  await new Promise(r => setTimeout(r, 500))
  return { success: true }
}

// Get all fund sources (mock)
export async function getFundSources() {
  // Mock: return two sources after short delay
  await new Promise(r => setTimeout(r, 300))
  return [
    { id: "wallet1", name: "صندوق اصلی" },
    { id: "bank1", name: "حساب بانکی" }
  ]
}

// Get balance of a fund source (mock)
export async function getFundSourceBalance(fundSourceId) {
  // Mock: return different balances for each source
  await new Promise(r => setTimeout(r, 250))
  if (fundSourceId === "wallet1") return { balance: 80000000000 }
  if (fundSourceId === "bank1") return { balance: 50000 }
  return { balance: 0 }
}
