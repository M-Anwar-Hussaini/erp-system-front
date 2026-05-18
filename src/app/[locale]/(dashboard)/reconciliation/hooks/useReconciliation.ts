// @ts-nocheck
"use client"
// @ts-nocheck
import { useState, useEffect, useCallback } from 'react'
import {
  getAccountsByType,
  getTransactions,
  postCheckpoint,
  putMatch,
  postReconciliation,
  postAdjustment,
  updateTransaction,
  createTransaction,
  deleteTransaction,
} from '../services/reconciliationService'

// Custom hook to manage reconciliation state and operations
export default function useReconciliation({ initialPageSize = 20 } = {}) {
  const [accountType, setAccountType] = useState(null)
  const [accounts, setAccounts] = useState([])
  const [accountId, setAccountId] = useState(null)
  const [fromDate, setFromDate] = useState(null)
  const [toDate, setToDate] = useState(null)
  const [openingBalanceSystem, setOpeningBalanceSystem] = useState(0)
  const [openingBalanceExternal, setOpeningBalanceExternal] = useState(0)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [transactions, setTransactions] = useState([]) // current page
  const [total, setTotal] = useState(0)

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [matchingGroups, setMatchingGroups] = useState([])
  const [matchSuggestions, setMatchSuggestions] = useState({})
  const [checkpoints, setCheckpoints] = useState([])
  const [externalTransactionsMap, setExternalTransactionsMap] = useState({})

  const [loadingAccounts, setLoadingAccounts] = useState(false)
  const [loadingTransactions, setLoadingTransactions] = useState(false)
  const [loadingAction, setLoadingAction] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (accountType) loadAccounts(accountType)
    else setAccounts([])
  }, [accountType])

  // If backend returns exactly one account for selected type, auto-select it to reduce clicks
  useEffect(() => {
    if (accounts && accounts.length === 1 && !accountId) {
      setAccountId(accounts[0].id)
    }
  }, [accounts])

  useEffect(() => {
    // reset when account changes
    setPage(1)
    setTransactions([])
    setTotal(0)
    setCheckpoints([])
    setMatchingGroups([])
    setExternalTransactionsMap({})
    setSelectedRowKeys([])
  }, [accountId])

  const loadAccounts = useCallback(async (type) => {
    setLoadingAccounts(true)
    setError(null)
    try {
      const res = await getAccountsByType(type)
      setAccounts(res)
    } catch (err) {
      setError(err.message || 'Failed to load accounts')
    } finally {
      setLoadingAccounts(false)
    }
  }, [])

  const loadTransactions = useCallback(
    async (opts = {}) => {
      if (!accountId) return
      const p = opts.page ?? page
      const ps = opts.pageSize ?? pageSize
      setLoadingTransactions(true)
      setError(null)
      try {
        const res = await getTransactions({
          accountId,
          page: p,
          pageSize: ps,
          fromDate,
          toDate,
          openingBalance: openingBalanceSystem,
        })
        setTransactions(res.data)
        setTotal(res.total)
        setPage(p)
      } catch (err) {
        setError(err.message || 'Failed to load transactions')
      } finally {
        setLoadingTransactions(false)
      }
    },
    [accountId, page, pageSize, fromDate, toDate, openingBalanceSystem],
  )

  // calculate system balance for given batch/page
  const systemBalanceForBatch = (txs) => {
    if (!txs || txs.length === 0) return openingBalanceSystem
    return txs[txs.length - 1].runningBalance ?? openingBalanceSystem
  }

  const createMatchingGroup = async ({ note } = {}) => {
    setLoadingAction(true)
    setError(null)
    try {
      const selected = transactions.filter((t) => selectedRowKeys.includes(t.id))
      if (selected.length === 0) throw new Error('No transactions selected')
      const totalMatchedAmount = selected.reduce((s, t) => s + ((t.debit || 0) - (t.credit || 0)), 0)
      const group = { id: `match-${Date.now()}`, transactionIds: selected.map((t) => t.id), totalMatchedAmount, note }
      const saved = await putMatch(group)
      // update local transactions to mark matched
      setTransactions((prev) => prev.map((t) => (selectedRowKeys.includes(t.id) ? { ...t, matched: true, matchedGroupId: saved.id, status: 'matched' } : t)))
      setMatchingGroups((prev) => [...prev, saved])
      setSelectedRowKeys([])
      return saved
    } catch (err) {
      setError(err.message || 'Failed to create matching group')
      throw err
    } finally {
      setLoadingAction(false)
    }
  }

  const saveCheckpoint = async ({ batchIndex, externalBalance }) => {
    setLoadingAction(true)
    setError(null)
    try {
      // load transactions for this batch if not loaded
      const pageIndex = batchIndex
      // if current page is not the requested page, fetch it temporarily
      let txs = transactions
      if (page !== pageIndex) {
        const res = await getTransactions({ accountId, page: pageIndex, pageSize })
        txs = res.data
      }
      const systemBalance = systemBalanceForBatch(txs)
      const diff = systemBalance - (externalBalance ?? 0)
      const payload = { batchIndex: pageIndex, externalBalance: externalBalance ?? 0, systemBalance, difference: diff }
      const savedResp = await postCheckpoint(payload)
      const saved = { ...savedResp }
      // if difference is zero, auto-mark reviewed to reduce clicks (safe, no adjustment)
      if (typeof saved.difference === 'number' && saved.difference === 0) saved.reviewed = true
      setCheckpoints((prev) => {
        // replace if exists
        const others = prev.filter((p) => p.batchIndex !== saved.batchIndex)
        return [...others, saved].sort((a, b) => a.batchIndex - b.batchIndex)
      })
      return saved
    } catch (err) {
      setError(err.message || 'Failed to save checkpoint')
      throw err
    } finally {
      setLoadingAction(false)
    }
  }

  // Return sum of external transactions for a batch (helper for UI auto-fill)
  const getExternalSum = (batchIndex) => {
    const list = externalTransactionsMap[batchIndex] || []
    return list.reduce((s, t) => s + Number(t.amount || 0), 0)
  }

  // Auto-suggest matching groups for a given batch (does NOT persist changes)
  const autoSuggestMatches = async (batchIndex) => {
    setLoadingAction(true)
    setError(null)
    try {
      let txs = transactions
      if (page !== batchIndex) {
        const res = await getTransactions({ accountId, page: batchIndex, pageSize })
        txs = res.data
      }
      const externalList = externalTransactionsMap[batchIndex] || []
      const suggestions = []
      // prepare system list of unmatched txs with net amount
      const sysList = (txs || []).filter((t) => !t.matched).map((t) => ({ ...t, net: (t.debit || 0) - (t.credit || 0), _used: false }))

      for (const ext of externalList) {
        const target = Number(ext.amount || 0)
        // exact single match
        const exact = sysList.find((s) => !s._used && Math.abs(s.net - target) < 0.0001)
        if (exact) {
          exact._used = true
          suggestions.push({ externalId: ext.id, external: ext, systemIds: [exact.id], systemAmounts: [exact.net], total: exact.net, confidence: 'exact' })
          continue
        }
        // try pair combination
        let pair = null
        for (let i = 0; i < sysList.length; i++) {
          if (sysList[i]._used) continue
          for (let j = i + 1; j < sysList.length; j++) {
            if (sysList[j]._used) continue
            if (Math.abs((sysList[i].net + sysList[j].net) - target) < 0.0001) {
              pair = [sysList[i], sysList[j]]
              break
            }
          }
          if (pair) break
        }
        if (pair) {
          pair.forEach((p) => (p._used = true))
          suggestions.push({ externalId: ext.id, external: ext, systemIds: pair.map((p) => p.id), systemAmounts: pair.map((p) => p.net), total: pair.reduce((s, p) => s + p.net, 0), confidence: 'partial' })
          continue
        }
        // no match
        suggestions.push({ externalId: ext.id, external: ext, systemIds: [], systemAmounts: [], total: 0, confidence: 'none' })
      }

      setMatchSuggestions((prev) => ({ ...prev, [batchIndex]: suggestions }))
      return suggestions
    } catch (err) {
      setError(err.message || 'Failed to compute suggestions')
      return []
    } finally {
      setLoadingAction(false)
    }
  }

  // Apply suggestions (persist matching groups for suggestions that have systemIds)
  const applyMatchSuggestions = async (batchIndex) => {
    setLoadingAction(true)
    setError(null)
    try {
      const suggestions = matchSuggestions[batchIndex] || []
      const created = []
      for (const s of suggestions) {
        if (s.systemIds && s.systemIds.length) {
          const group = { id: `match-${Date.now()}`, transactionIds: s.systemIds, totalMatchedAmount: s.total, note: 'Auto-suggested match' }
          const saved = await putMatch(group)
          // update local transactions on this page
          setTransactions((prev) => prev.map((t) => (s.systemIds.includes(t.id) ? { ...t, matched: true, matchedGroupId: saved.id, status: 'matched' } : t)))
          setMatchingGroups((prev) => [...prev, saved])
          created.push(saved)
        }
      }
      // clear suggestions for this batch
      setMatchSuggestions((prev) => {
        const copy = { ...prev }
        delete copy[batchIndex]
        return copy
      })
      return created
    } catch (err) {
      setError(err.message || 'Failed to apply suggestions')
      throw err
    } finally {
      setLoadingAction(false)
    }
  }

  const markCheckpointReviewed = (batchIndex, reviewed = true) => {
    setCheckpoints((prev) => prev.map((c) => (c.batchIndex === batchIndex ? { ...c, reviewed } : c)))
  }

  const addExternalTransaction = (batchIndex, tx) => {
    setExternalTransactionsMap((prev) => {
      const list = prev[batchIndex] ? [...prev[batchIndex]] : []
      list.push({ id: `ext-${Date.now()}`, ...tx })
      return { ...prev, [batchIndex]: list }
    })
  }

  const removeExternalTransaction = (batchIndex, txId) => {
    setExternalTransactionsMap((prev) => {
      const list = (prev[batchIndex] || []).filter((t) => t.id !== txId)
      return { ...prev, [batchIndex]: list }
    })
  }

  const finalizeReconciliation = async () => {
    setLoadingAction(true)
    setError(null)
    try {
      const totalPages = Math.ceil(total / pageSize) || 1
      // ensure every batch has a reviewed checkpoint
      for (let i = 1; i <= totalPages; i++) {
        const cp = checkpoints.find((c) => c.batchIndex === i)
        if (!cp || !cp.reviewed) throw new Error('All checkpoints must be reviewed before finalizing')
      }
      const payload = {
        accountType,
        accountId,
        fromDate,
        toDate,
        openingBalanceSystem,
        openingBalanceExternal,
        checkpoints,
        matchingGroups,
      }
      const res = await postReconciliation(payload)
      return res
    } catch (err) {
      setError(err.message || 'Failed to finalize reconciliation')
      throw err
    } finally {
      setLoadingAction(false)
    }
  }

  return {
    // state
    accountType,
    setAccountType,
    accounts,
    loadingAccounts,
    accountId,
    setAccountId,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    openingBalanceSystem,
    setOpeningBalanceSystem,
    openingBalanceExternal,
    setOpeningBalanceExternal,
    // transactions & paging
    transactions,
    total,
    page,
    setPage,
    pageSize,
    setPageSize,
    loadTransactions,
    loadingTransactions,
    // selection & matching
    selectedRowKeys,
    setSelectedRowKeys,
    createMatchingGroup,
    matchingGroups,
    // checkpoints & external
    checkpoints,
    saveCheckpoint,
    markCheckpointReviewed,
    externalTransactionsMap,
    addExternalTransaction,
    removeExternalTransaction,
    // matching suggestions
    matchSuggestions,
    autoSuggestMatches,
    applyMatchSuggestions,
    getExternalSum,
    // finalize
    finalizeReconciliation,
    // misc
    loadingAction,
    error,
    // convenience CRUD
    updateTransaction,
    createTransaction,
    deleteTransaction,
    postAdjustment,
    putMatch,
    postReconciliation,
  }
}
