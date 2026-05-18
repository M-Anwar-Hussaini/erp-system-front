// @ts-nocheck
// reconciliationService.js
// API functions for the Reconciliation module (client-side).
// Designed to call real backend endpoints when available, but fall back to
// deterministic mock data so the UI works in disconnected environments.

// Data shape notes (JSDoc-like):
// Transaction: { id, date, description, debit, credit, runningBalance, matched?, matchedGroupId?, status? }
// Checkpoint: { id, batchIndex, externalBalance, systemBalance, difference, status, reviewed }

// deterministic mock generator for transactions
function generateMockTransactions(accountId, count = 57, openingBalance = 10000) {
  const txs = []
  let balance = openingBalance
  for (let i = 1; i <= count; i++) {
    const debit = i % 3 === 0 ? Math.round(200 + (i % 5) * 30) : 0
    const credit = i % 3 !== 0 ? Math.round(100 + (i % 4) * 25) : 0
    balance = balance + debit - credit
    txs.push({
      id: `${accountId}-tx-${i}`,
      date: new Date(2024, (i % 12), (i % 27) + 1).toISOString().slice(0, 10),
      description: `Mock Transaction ${i}`,
      debit,
      credit,
      runningBalance: balance,
      matched: false,
      matchedGroupId: null,
      status: 'unmatched',
    })
  }
  return txs
}

// GET accounts by type
export async function getAccountsByType(type) {
  try {
    const res = await fetch(`/api/reconciliation/accounts?type=${encodeURIComponent(type)}`)
    if (!res.ok) throw new Error('Failed to fetch accounts')
    return await res.json()
  } catch (err) {
    return [
      { id: `${type}-1`, name: `${type} - حساب ۱` },
      { id: `${type}-2`, name: `${type} - حساب ۲` },
    ]
  }
}

// GET transactions (server-ready pagination). Returns { data: Transaction[], total }
export async function getTransactions({ accountId, page = 1, pageSize = 10, fromDate, toDate, openingBalance = 10000 }) {
  try {
    const q = new URLSearchParams()
    q.set('accountId', accountId)
    q.set('page', String(page))
    q.set('pageSize', String(pageSize))
    if (fromDate) q.set('from', fromDate)
    if (toDate) q.set('to', toDate)
    const res = await fetch(`/api/reconciliation/transactions?${q.toString()}`)
    if (!res.ok) throw new Error('Failed to fetch transactions')
    return await res.json()
  } catch (err) {
    const all = generateMockTransactions(accountId, 57, openingBalance)
    const start = (page - 1) * pageSize
    const data = all.slice(start, start + pageSize)
    return { data, total: all.length }
  }
}

// POST checkpoint: save a batch checkpoint
export async function postCheckpoint(payload) {
  try {
    const res = await fetch('/api/reconciliation/checkpoint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('Failed to save checkpoint')
    return await res.json()
  } catch (err) {
    const now = new Date().toISOString()
    const systemBalance = payload.systemBalance ?? 0
    const externalBalance = payload.externalBalance ?? 0
    const diff = systemBalance - externalBalance
    return {
      id: `chk-${Date.now()}`,
      batchIndex: payload.batchIndex ?? 1,
      externalBalance,
      systemBalance,
      difference: diff,
      status: diff === 0 ? 'balanced' : 'mismatch',
      reviewed: true,
      createdAt: now,
    }
  }
}

// PUT match (create or update matching group)
export async function putMatch(group) {
  try {
    const res = await fetch('/api/reconciliation/match', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(group),
    })
    if (!res.ok) throw new Error('Failed to save matching group')
    return await res.json()
  } catch (err) {
    return { ...group, id: group.id ?? `match-${Date.now()}`, createdAt: new Date().toISOString() }
  }
}

// POST reconciliation (finalize)
export async function postReconciliation(payload) {
  try {
    const res = await fetch('/api/reconciliation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('Failed to save reconciliation')
    return await res.json()
  } catch (err) {
    return { id: `recon-${Date.now()}` }
  }
}

// POST adjustment entry when reconciliation requires adjustments
export async function postAdjustment(payload) {
  try {
    const res = await fetch('/api/reconciliation/adjustment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('Failed to post adjustment')
    return await res.json()
  } catch (err) {
    return { id: `adj-${Date.now()}`, success: true }
  }
}

// convenience: update single transaction (fallback echo)
export async function updateTransaction(transactionId, payload) {
  try {
    const res = await fetch(`/api/reconciliation/transactions/${transactionId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('Failed to update transaction')
    return await res.json()
  } catch (err) {
    return { id: transactionId, ...payload }
  }
}

// convenience: create/delete transaction (mock)
export async function createTransaction(payload) {
  try {
    const res = await fetch('/api/reconciliation/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('Failed to create transaction')
    return await res.json()
  } catch (err) {
    return { id: `tx-${Date.now()}`, ...payload }
  }
}

export async function deleteTransaction(transactionId) {
  try {
    const res = await fetch(`/api/reconciliation/transactions/${transactionId}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Failed to delete transaction')
    return { success: true }
  } catch (err) {
    return { success: false }
  }
}
