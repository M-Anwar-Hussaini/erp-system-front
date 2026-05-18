// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState } from "react";
import { Card as AntCard, Row, Col, Statistic, Tooltip } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

// UI component to display four project statistics using Ant Design.
// Accepts a `stats` prop with fields:
// { totalProjects, supervises, completedProjects, incompleteProjects }
// Includes loading and error states and Persian tooltips.
const Card = ({ stats = null, loading: propLoading = false }) => {
  // State to hold the numeric values shown in the UI
  const [data, setData] = useState({
    totalProjects: 0,
    supervises: 0,
    completedProjects: 0,
    incompleteProjects: 0,
  });

  // Loading state for UI feedback
  const [loading, setLoading] = useState(Boolean(propLoading));

  // Error state (in case fetching or processing fails)
  const [error, setError] = useState(null);

  // Sync incoming prop `stats` into local state. If no props are
  // provided, component stays with default zeros and not loading.
  useEffect(() => {
    if (stats) {
      setLoading(true);
      try {
        setData({
          totalProjects: stats.totalProjects ?? 0,
          supervises: stats.supervises ?? 0,
          completedProjects: stats.completedProjects ?? 0,
          incompleteProjects: stats.incompleteProjects ?? 0,
        });
      } catch (err) {
        setError(err.message || "Failed to load stats");
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [stats]);

  const cards = [
    {
      key: "totalProjects",
      title: "تعداد پروژه‌ها",
      value: data.totalProjects,
      tooltip: "تعداد کل پروژه‌ها در سیستم",
    },
    {
      key: "supervises",
      title: "تعداد نظارت",
      value: data.supervises,
      tooltip: "تعداد وظایف یا موارد نظارتی مرتبط با پروژه‌ها",
    },
    {
      key: "completedProjects",
      title: "پروژه‌های تکمیل‌شده",
      value: data.completedProjects,
      tooltip: "پروژه‌هایی که به پایان رسیده و بسته شده‌اند",
    },
    {
      key: "incompleteProjects",
      title: "پروژه‌های تکمیل‌نشده",
      value: data.incompleteProjects,
      tooltip: "پروژه‌هایی که هنوز در حال انجام هستند",
    },
  ];

  if (error) {
    return <div className="text-red-600">Error: {error}</div>;
  }

  return (
    <div className="w-full">
      <Row gutter={[16, 16]}>
        {cards.map((c) => (
          <Col key={c.key} xs={24} sm={12} lg={6}>
            <AntCard bordered={false} loading={loading} className="rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-500 mb-2">{c.title}</div>
                  <Statistic value={c.value} valueStyle={{ fontSize: 28 }} />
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
