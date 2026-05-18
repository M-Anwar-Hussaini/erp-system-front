// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useState, useMemo, useEffect } from "react";
import { Card, InputNumber, Button, Alert, Space, Tag, Tooltip } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

// CheckpointPanel: shows system balance for the current batch, allows entering external balance,
// calculates difference and saves checkpoint. Also shows external transactions and quick actions.
const CheckpointPanel = ({
  batchIndex,
  transactions,
  openingBalanceSystem,
  externalTransactions = [],
  onAddExternalTransaction,
  onRemoveExternalTransaction,
  onSaveCheckpoint,
  checkpoint,
  onMarkReviewed,
}) => {
  const [externalValue, setExternalValue] = useState(
    checkpoint ? checkpoint.externalBalance : 0,
  );

  // when external transactions change and there's no saved checkpoint, auto-fill the external value
  useEffect(() => {
    if (!checkpoint) {
      const sum = (externalTransactions || []).reduce(
        (s, t) => s + (t.amount || 0),
        0,
      );
      setExternalValue(sum);
    }
  }, [externalTransactions, checkpoint]);

  const systemBalance = useMemo(() => {
    if (!transactions || transactions.length === 0) return openingBalanceSystem;
    return (
      transactions[transactions.length - 1].runningBalance ??
      openingBalanceSystem
    );
  }, [transactions, openingBalanceSystem]);

  const difference = systemBalance - (externalValue || 0);

  const handleUseExternalSum = () => {
    const sum = (externalTransactions || []).reduce(
      (s, t) => s + (t.amount || 0),
      0,
    );
    setExternalValue(sum);
  };

  const handleSave = async () => {
    await onSaveCheckpoint({
      batchIndex,
      externalBalance: Number(externalValue || 0),
    });
  };

  return (
    <Card title={`Checkpoint — Batch ${batchIndex}`} className="mb-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <div className="text-sm text-gray-500">
            System Balance{" "}
            <Tooltip title="Running balance تا انتهای این صفحه">
              <InfoCircleOutlined className="ml-2" />
            </Tooltip>
          </div>
          <div className="text-lg font-semibold">
            {(systemBalance || 0).toLocaleString()}
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-500">External Balance</div>
          <InputNumber
            className="w-full"
            value={externalValue}
            onChange={(v) => setExternalValue(v)}
          />
          <div className="mt-2">
            <Space>
              <Button onClick={handleUseExternalSum}>
                Use External Transactions Sum
              </Button>
              <Button
                onClick={() =>
                  onAddExternalTransaction(batchIndex, {
                    date: new Date().toISOString().slice(0, 10),
                    description: "Manual external",
                    amount: 0,
                  })
                }
              >
                Add External Tx
              </Button>
            </Space>
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-500">Difference</div>
          <div className="text-lg font-semibold">
            {difference.toLocaleString()}
          </div>
          {difference !== 0 ? (
            <Alert
              type="warning"
              message="Mismatch: checkpoint flagged"
              className="mt-2"
            />
          ) : (
            <Tag color="green" className="mt-2">
              Balanced
            </Tag>
          )}
          <div className="mt-3">
            <Space>
              <Button type="primary" onClick={handleSave}>
                Save Checkpoint
              </Button>
              <Button onClick={() => onMarkReviewed(batchIndex, true)}>
                Mark Reviewed
              </Button>
            </Space>
          </div>
        </div>
      </div>

      {externalTransactions && externalTransactions.length > 0 && (
        <div className="mt-4">
          <div className="font-medium">External Transactions</div>
          <div className="mt-2">
            {externalTransactions.map((et) => (
              <div
                key={et.id}
                className="flex items-center justify-between py-1"
              >
                <div>
                  {et.date} — {et.description} —{" "}
                  {Number(et.amount || 0).toLocaleString()}
                </div>
                <Button
                  size="small"
                  onClick={() => onRemoveExternalTransaction(batchIndex, et.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};

export default CheckpointPanel;
