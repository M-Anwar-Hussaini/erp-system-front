// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useMemo } from "react";
import { Card, Button, Statistic, Row, Col } from "antd";

// SummaryPanel: shows totals and finalization control
const SummaryPanel = ({
  checkpoints = [],
  matchingGroups = [],
  openingBalanceSystem = 0,
  openingBalanceExternal = 0,
  onComplete,
  readyToComplete = false,
  loading,
}) => {
  const lastCheckpoint = useMemo(() => {
    if (!checkpoints || checkpoints.length === 0) return null;
    return [...checkpoints]
      .sort((a, b) => a.batchIndex - b.batchIndex)
      .slice(-1)[0];
  }, [checkpoints]);

  const totalSystemBalance = lastCheckpoint
    ? lastCheckpoint.systemBalance
    : openingBalanceSystem;
  const totalExternalBalance = lastCheckpoint
    ? lastCheckpoint.externalBalance
    : openingBalanceExternal;
  const totalMatched = (matchingGroups || []).reduce(
    (s, g) => s + (g.totalMatchedAmount || 0),
    0,
  );
  const totalDifference =
    (totalSystemBalance || 0) - (totalExternalBalance || 0);

  return (
    <Card title="Summary" style={{ position: "sticky", top: 20 }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Statistic
            title="Total System Balance"
            value={(totalSystemBalance || 0).toLocaleString()}
          />
        </Col>
        <Col span={24}>
          <Statistic
            title="Total External Balance"
            value={(totalExternalBalance || 0).toLocaleString()}
          />
        </Col>
        <Col span={24}>
          <Statistic
            title="Total Matched Amount"
            value={(totalMatched || 0).toLocaleString()}
          />
        </Col>
        <Col span={24}>
          <Statistic
            title="Total Difference"
            value={(totalDifference || 0).toLocaleString()}
          />
        </Col>
      </Row>
      <div className="mt-4">
        <Button
          type="primary"
          onClick={onComplete}
          disabled={!readyToComplete || loading}
          loading={loading}
          block
        >
          Complete Reconciliation
        </Button>
      </div>
    </Card>
  );
};

export default SummaryPanel;
