// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState } from "react";
import { Card as AntCard, Row, Col, Statistic, Tooltip } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

// Card grid showing four monetary metrics for a project.
// Displays: قرارداد (contract), داده‌شده (paid), باقی‌مانده (remaining), مصارف (expenses).
// Props:
// - `stats`: optional object with numeric fields: contractAmount, paidAmount, remainingAmount, expenses
// - `loading`: optional boolean to show loading state
const Card = ({ stats = null, loading: propLoading = false }) => {
  // Local numeric state for the four cards
  const [data, setData] = useState({
    contractAmount: 0,
    paidAmount: 0,
    remainingAmount: 0,
    expenses: 0,
  });

  // Loading state for the cards
  const [loading, setLoading] = useState(Boolean(propLoading));

  // Optional error state
  const [error, setError] = useState(null);

  // Format numbers for Persian locale
  const formatCurrency = (v) => {
    const n = typeof v === "number" ? v : Number(v || 0);
    try {
      return new Intl.NumberFormat("fa-IR").format(n);
    } catch (e) {
      return n.toLocaleString();
    }
  };

  // Sync incoming `stats` and compute remaining when not provided
  useEffect(() => {
    setLoading(Boolean(propLoading));
    if (!stats) return setLoading(Boolean(propLoading));

    setLoading(true);
    try {
      const contract = Number(stats.contractAmount ?? stats.contract ?? 0);
      const paid = Number(stats.paidAmount ?? stats.paid ?? 0);
      const expenses = Number(stats.expenses ?? 0);
      const remaining = Number(
        stats.remainingAmount ??
          stats.remaining ??
          Math.max(0, contract - paid),
      );

      setData({
        contractAmount: contract,
        paidAmount: paid,
        remainingAmount: remaining,
        expenses: expenses,
      });
    } catch (err) {
      setError(err?.message || "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }, [stats, propLoading]);

  const cards = [
    {
      key: "contract",
      title: "مبلغ قرارداد",
      value: data.contractAmount,
      tooltip: "مقدار قرارداد شده",
    },
    {
      key: "paid",
      title: "مبلغ داده‌شده",
      value: data.paidAmount,
      tooltip: "مقدار پرداخت‌شده / دریافتی برای پروژه",
    },
    {
      key: "remaining",
      title: "مبلغ باقی‌مانده",
      value: data.remainingAmount,
      tooltip: "باقی‌مانده از قرارداد (قرارداد - داده‌شده)",
    },
    {
      key: "progress",
      title: "میزان پیش رفت",
      value: data.expenses,
      tooltip: "این پروژه چقدر پیش رفته",
    },
  ];

  if (error) return <div className="text-red-600">Error: {error}</div>;

  return (
    <div className="w-full">
      <Row gutter={[16, 16]}>
        {cards.map((c) => (
          <Col key={c.key} xs={24} sm={12} lg={6}>
            <AntCard bordered={false} loading={loading} className="rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-500 mb-2">{c.title}</div>
                  <Statistic
                    value={formatCurrency(c.value)}
                    valueStyle={{ fontSize: 28 }}
                  />
                </div>
                <Tooltip title={c.tooltip} placement="top">
                  <InfoCircleOutlined
                    style={{ fontSize: 18, color: "#8b8b8b" }}
                  />
                </Tooltip>
              </div>
            </AntCard>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default Card;
