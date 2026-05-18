// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState, useMemo } from "react";
import {
  Row,
  Col,
  Card,
  Button,
  Space,
  Modal,
  Input,
  message,
  Alert,
} from "antd";
import useReconciliation from "../hooks/useReconciliation";
import ReconciliationSetup from "./ReconciliationSetup";
import TransactionsTable from "./TransactionsTable";
import CheckpointPanel from "./CheckpointPanel";
import SummaryPanel from "./SummaryPanel";

//TODO - fetch data from server
/**
 * ReconciliationModule
 *
 * Summary
 * The ReconciliationModule component provides the primary UI for the account
 * reconciliation workflow. Responsibilities include:
 * - configuring the account and date range (Setup)
 * - loading and displaying system transactions with pagination
 * - managing external transactions (e.g. bank statements) and mapping them to batches
 * - creating matching groups from selected transactions
 * - running and applying auto-suggested matches
 * - saving checkpoints and finalizing reconciliation after review
 *
 * Business context (WHY)
 * Accountants and finance staff use this module to reconcile ledger balances
 * maintained in the system with external sources such as bank statements.
 * The module supports an auditable workflow: opening balances, matching,
 * checkpoints, and finalization.
 *
 * Dependencies
 * - Hook `useReconciliation()` which encapsulates domain logic and API interactions.
 * - Child components: `ReconciliationSetup`, `TransactionsTable`,
 *   `CheckpointPanel`, `SummaryPanel`.
 *
 * Hook outputs (summary)
 * - `accountType`, `setAccountType` — account selection
 * - `accounts`, `loadingAccounts` — available accounts and loading state
 * - `accountId`, `setAccountId` — selected account id
 * - `fromDate`, `toDate`, `setFromDate`, `setToDate` — reconciliation date range
 * - `openingBalanceSystem`, `openingBalanceExternal` — opening balances
 * - `transactions`, `total`, `page`, `pageSize`, `setPage`, `setPageSize`, `loadTransactions`
 * - `selectedRowKeys`, `setSelectedRowKeys` — selected rows for grouping
 * - `createMatchingGroup(note)`, `matchingGroups` — create/inspect matching groups
 * - `checkpoints`, `saveCheckpoint`, `markCheckpointReviewed` — checkpoint lifecycle
 * - `externalTransactionsMap`, `addExternalTransaction`, `removeExternalTransaction`
 * - `updateTransaction(id, payload)` — update a system transaction (e.g. matched)
 * - `autoSuggestMatches(page)`, `applyMatchSuggestions(page)`, `matchSuggestions`
 * - `finalizeReconciliation()` — finalize reconciliation and return result
 * - `loadingTransactions`, `loadingAction`, `error` — operational state
 *
 * Data shapes (examples)
 * - Transaction: `{ id, date, description, amount, matched, ... }`
 * - ExternalTx: `{ id|externalId, date, description, amount }`
 * - MatchingSuggestion: `{ externalId, external, systemIds: [], confidence }`
 *
 * High-level flow
 * 1. User configures account and date range → `loadTransactions({ page: 1 })`
 * 2. `TransactionsTable` displays system transactions; user selects or confirms items
 * 3. User may create matching groups or run auto-suggest
 * 4. External transactions are added to checkpoints and reviewed
 * 5. After all checkpoints are reviewed, `finalizeReconciliation()` is called
 *
 * Business rules
 * - Finalization is only permitted when all checkpoints are reviewed.
 * - Applying suggestions must be idempotent and auditable.
 * - Errors are surfaced to the user via `message.*` and should be logged server-side.
 *
 * Implementation notes
 * - This component is a UI container; core domain logic lives in `useReconciliation`
 *   for testability.
 * - For local testing, the hook or services may provide mock data.
 *
 * @returns {JSX.Element}
 * @throws {Error} When the hook is unavailable or API calls fail
 * @example
 * <ReconciliationModule />
 */

const ReconciliationModule = () => {
  // hook manages state and API interactions
  const recon = useReconciliation();

  const {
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
    transactions,
    total,
    page,
    setPage,
    pageSize,
    setPageSize,
    loadTransactions,
    loadingTransactions,
    selectedRowKeys,
    setSelectedRowKeys,
    createMatchingGroup,
    matchingGroups,
    checkpoints,
    saveCheckpoint,
    markCheckpointReviewed,
    externalTransactionsMap,
    addExternalTransaction,
    removeExternalTransaction,
    finalizeReconciliation,
    loadingAction,
    error,
    updateTransaction,
    matchSuggestions,
    autoSuggestMatches,
    applyMatchSuggestions,
    getExternalSum,
  } = recon;

  useEffect(() => {
    // initial fetch if accountId exists
    if (accountId) loadTransactions({ page: 1 });
  }, [accountId]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil((total || 0) / pageSize)),
    [total, pageSize],
  );

  const handleTableChange = (pagination, filters, sorter) => {
    const nextPage = pagination.current;
    const nextSize = pagination.pageSize;
    setPage(nextPage);
    setPageSize(nextSize);
    loadTransactions({ page: nextPage, pageSize: nextSize });
  };

  const onConfirmToggle = async (transactionId, checked) => {
    try {
      await updateTransaction(transactionId, { matched: checked });
      message.success("Transaction updated");
      // reload current page to reflect server state
      await loadTransactions({ page });
    } catch (err) {
      message.error(err.message || "Failed to update transaction");
    }
  };

  const [matchModalVisible, setMatchModalVisible] = useState(false);
  const [matchNote, setMatchNote] = useState("");
  const [suggestModalVisible, setSuggestModalVisible] = useState(false);

  const openMatchModal = () => setMatchModalVisible(true);
  const handleCreateMatch = async () => {
    try {
      await createMatchingGroup({ note: matchNote });
      message.success("Matching group created");
      setMatchModalVisible(false);
      setMatchNote("");
    } catch (err) {
      message.error(err.message || "Failed to create match");
    }
  };

  const handleAutoSuggest = async () => {
    try {
      const suggestions = await autoSuggestMatches(page);
      if (!suggestions || suggestions.length === 0) {
        message.info("No suggestions available for this batch");
        return;
      }
      setSuggestModalVisible(true);
    } catch (err) {
      message.error(err.message || "Auto-suggest failed");
    }
  };

  const handleApplySuggestions = async () => {
    try {
      const created = await applyMatchSuggestions(page);
      if (created && created.length) {
        message.success(`${created.length} suggested matches applied`);
      } else {
        message.info("No suggested matches to apply");
      }
      setSuggestModalVisible(false);
      // reload current page
      await loadTransactions({ page });
    } catch (err) {
      message.error(err.message || "Failed to apply suggestions");
    }
  };

  const currentCheckpoint = checkpoints.find((c) => c.batchIndex === page);
  const externalTxs = externalTransactionsMap[page] || [];

  const readyToComplete = (() => {
    const pages = totalPages;
    for (let i = 1; i <= pages; i++) {
      const cp = checkpoints.find((c) => c.batchIndex === i);
      if (!cp || !cp.reviewed) return false;
    }
    return true;
  })();

  const handleComplete = async () => {
    try {
      const res = await finalizeReconciliation();
      message.success(`Reconciliation saved: ${res.id}`);
    } catch (err) {
      message.error(err.message || "Failed to finalize");
    }
  };

  return (
    <div className="p-1">
      <h2 className="text-2xl mb-4">Reconciliation — تطبیق حساب‌ها</h2>
      {error && <Alert type="error" message={error} className="mb-4" />}

      <Row gutter={4}>
        <Col xs={24} md={19} className="flex flex-col gap-10">
          <Card className="mb-4" size="small" type="inner" title="Setup">
            <ReconciliationSetup
              accountType={accountType}
              setAccountType={setAccountType}
              accounts={accounts}
              loadingAccounts={loadingAccounts}
              accountId={accountId}
              setAccountId={setAccountId}
              fromDate={fromDate}
              setFromDate={setFromDate}
              toDate={toDate}
              setToDate={setToDate}
              openingBalanceSystem={openingBalanceSystem}
              setOpeningBalanceSystem={setOpeningBalanceSystem}
              openingBalanceExternal={openingBalanceExternal}
              setOpeningBalanceExternal={setOpeningBalanceExternal}
              onApply={() => loadTransactions({ page: 1, pageSize })}
            />
          </Card>

          <Card
            className="my-4"
            title={`Transactions — Batch ${page}`}
            size="small"
            type="inner"
          >
            <div className="flex justify-between items-center mb-3">
              <Space>
                <Button onClick={() => loadTransactions({ page })}>
                  Refresh Page
                </Button>
                <Button
                  onClick={openMatchModal}
                  disabled={!selectedRowKeys.length}
                >
                  Group Selected
                </Button>
                <Button onClick={handleAutoSuggest}>
                  Auto-suggest Matches
                </Button>
              </Space>
              <div>
                Batch {page} / {totalPages}
              </div>
            </div>

            <TransactionsTable
              transactions={transactions}
              loading={loadingTransactions}
              selectedRowKeys={selectedRowKeys}
              onSelectChange={(keys) => setSelectedRowKeys(keys)}
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={(p, ps) => {
                setPage(p);
                setPageSize(ps);
                loadTransactions({ page: p, pageSize: ps });
              }}
              onTableChange={handleTableChange}
              onConfirmToggle={onConfirmToggle}
            />
          </Card>

          <CheckpointPanel
            batchIndex={page}
            transactions={transactions}
            openingBalanceSystem={openingBalanceSystem}
            externalTransactions={externalTxs}
            onAddExternalTransaction={(b, tx) => addExternalTransaction(b, tx)}
            onRemoveExternalTransaction={(b, id) =>
              removeExternalTransaction(b, id)
            }
            onSaveCheckpoint={async ({ batchIndex, externalBalance }) => {
              try {
                await saveCheckpoint({ batchIndex, externalBalance });
                message.success("Checkpoint saved");
              } catch (err) {
                message.error(err.message || "Failed to save checkpoint");
              }
            }}
            checkpoint={currentCheckpoint}
            onMarkReviewed={(b, reviewed) =>
              markCheckpointReviewed(b, reviewed)
            }
          />
        </Col>
        <Col xs={24} md={5}>
          <SummaryPanel
            checkpoints={checkpoints}
            matchingGroups={matchingGroups}
            openingBalanceSystem={openingBalanceSystem}
            openingBalanceExternal={openingBalanceExternal}
            onComplete={handleComplete}
            readyToComplete={readyToComplete}
            loading={loadingAction}
          />
        </Col>
      </Row>

      <Modal
        title="Create Matching Group"
        visible={matchModalVisible}
        onOk={handleCreateMatch}
        onCancel={() => setMatchModalVisible(false)}
        okText="Create"
      >
        <Input.TextArea
          value={matchNote}
          onChange={(e) => setMatchNote(e.target.value)}
          placeholder="Note for this matching group"
        />
      </Modal>

      <Modal
        title="Suggested Matches"
        visible={suggestModalVisible}
        onOk={handleApplySuggestions}
        onCancel={() => setSuggestModalVisible(false)}
        okText="Apply All"
      >
        <div>
          {(matchSuggestions[page] || []).map((s) => (
            <div key={s.externalId} className="mb-3">
              <div className="font-medium">
                External: {s.external?.date} — {s.external?.description} —{" "}
                {Number(s.external?.amount || 0).toLocaleString()}
              </div>
              <div>
                Suggestion:{" "}
                {s.systemIds && s.systemIds.length
                  ? s.systemIds.join(", ")
                  : "No match"}{" "}
                — Confidence: {s.confidence}
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default ReconciliationModule;
