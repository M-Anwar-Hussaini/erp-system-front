// @ts-nocheck
/**
 * Expense service: API calls for expense module.
 * Uses `fetch` (no axios) and provides fallback mock data when API is unavailable.
 * Responsibilities:
 * - Fetch groups (GET)
 * - Create group (POST)
 * - Update group (PUT)
 * - Delete group (DELETE)
 * - Upload attachment (POST)
 * - Create expense (POST)
 */

const API_BASE = "/api/expenses";

async function handleResponse(res) {
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(`Request failed: ${res.status} ${res.statusText} ${text}`);
    err.status = res.status;
    throw err;
  }
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return res.json();
  return res.text();
}

export async function getGroups(search = "") {
  try {
    const url = `${API_BASE}/groups${search ? `?search=${encodeURIComponent(search)}` : ""}`;
    const res = await fetch(url, { method: "GET" });
    return await handleResponse(res);
  } catch (err) {
    // Fallback mock data when backend not available (keeps UI usable during dev)
    return [
      { id: "g1", name: "معاش کارمندان", usageCount: 35, active: true },
      { id: "g2", name: "کرایه دفتر", usageCount: 20, active: true },
      { id: "g3", name: "برق", usageCount: 10, active: false },
      { id: "g4", name: "تبلیغات", usageCount: 5, active: true },
    ];
  }
}

export async function getCashboxes(search = "") {
  try {
    const url = `${API_BASE}/cashboxes${search ? `?search=${encodeURIComponent(search)}` : ""}`;
    const res = await fetch(url, { method: "GET" });
    return await handleResponse(res);
  } catch (err) {
    // Fallback mock cashbox data for development
    return [
      { id: "1001", label: "دخل عمومی", balance: 150000 },
      { id: "1002", label: "حساب بانکی", balance: 500000 },
      { id: "1003", label: "دخل شعبه", balance: 25000 },
    ];
  }
}

export async function createGroup(payload) {
  const res = await fetch(`${API_BASE}/groups`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return await handleResponse(res);
}

export async function updateGroup(id, payload) {
  const res = await fetch(`${API_BASE}/groups/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return await handleResponse(res);
}

export async function deleteGroup(id) {
  const res = await fetch(`${API_BASE}/groups/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return await handleResponse(res);
}

export async function uploadAttachment(file) {
  // file: File object
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/attachments`, {
    method: "POST",
    body: form,
  });
  const data = await handleResponse(res);
  // Expect response shape: { url: '...' }
  if (typeof data === "object" && data.url) return data.url;
  return data;
}

export async function createExpense(payload) {
  // payload can be plain object or FormData
  const isForm = payload instanceof FormData;
  const res = await fetch(`${API_BASE}`, {
    method: "POST",
    headers: isForm ? undefined : { "Content-Type": "application/json" },
    body: isForm ? payload : JSON.stringify(payload),
  });
  return await handleResponse(res);
}

export default {
  getGroups,
  getCashboxes,
  createGroup,
  updateGroup,
  deleteGroup,
  uploadAttachment,
  createExpense,
};
