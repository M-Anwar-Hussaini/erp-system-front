// @ts-nocheck
// modules/shareholders/services/tableService.js
// Purpose: Handles API calls for shareholder profile tables (transactions, withdrawals, investments, dividends, transfers, loans)
// ACCA: Table data for shareholder reporting and compliance

// Get transactions
export const getTransactions = async (shareholderId) => {
  // API: GET /api/shareholders/:id/transactions
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/transactions`)
    if (!res.ok) throw new Error('Failed to fetch transactions')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Get withdrawals
export const getWithdrawals = async (shareholderId) => {
  // API: GET /api/shareholders/:id/withdrawals
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/withdrawals`)
    if (!res.ok) throw new Error('Failed to fetch withdrawals')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Get investments
export const getInvestments = async (shareholderId) => {
  // API: GET /api/shareholders/:id/investments
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/investments`)
    if (!res.ok) throw new Error('Failed to fetch investments')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Get dividends
export const getDividends = async (shareholderId) => {
  // API: GET /api/shareholders/:id/dividends
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/dividends`)
    if (!res.ok) throw new Error('Failed to fetch dividends')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Get share transfers
export const getTransfers = async (shareholderId) => {
  // API: GET /api/shareholders/:id/transfers
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/transfers`)
    if (!res.ok) throw new Error('Failed to fetch transfers')
    return await res.json()
  } catch (err) {
    throw err
  }
}

// Get loans
export const getLoans = async (shareholderId) => {
  // API: GET /api/shareholders/:id/loans
  try {
    const res = await fetch(`/api/shareholders/${shareholderId}/loans`)
    if (!res.ok) throw new Error('Failed to fetch loans')
    return await res.json()
  } catch (err) {
    throw err
  }
}
