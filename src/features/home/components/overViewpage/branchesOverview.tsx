// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Spin, Popover, Tag } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';
import dayjs from "dayjs";

const mockBranches = [
  {
    key: 1,
    name: "نمایندگی تهران مرکزی",
    city: "تهران",
    branchStatus: "Operational",
    warehouseStatus: "Stable",
    receivable: 125000000,
    payable: 83000000,
    cashBalance: 54000000,
    inventoryValue: 210000000,
    salesThisMonth: 98000000,
    purchaseThisMonth: 62000000,
    receiptsCount: 45,
    paymentsCount: 28,
    lastTransaction: "2026-03-02",
    createdAt: "2026-01-15"
  },
  {
    key: 2,
    name: "نمایندگی اصفهان",
    city: "اصفهان",
    branchStatus: "Operational",
    warehouseStatus: "Low Stock",
    receivable: 78000000,
    payable: 92000000,
    cashBalance: 31000000,
    inventoryValue: 145000000,
    salesThisMonth: 72000000,
    purchaseThisMonth: 85000000,
    receiptsCount: 31,
    paymentsCount: 34,
    lastTransaction: "2026-03-01",
    createdAt: "2026-02-01"
  }
];

// طیف آبی سازمانی
const blueScale = {
  Operational: { lightBg: "#e6f4ff", lightText: "#1677ff", darkBg: "#102a43", darkText: "#69b1ff" },
  Suspended: { lightBg: "#edf5ff", lightText: "#1d4ed8", darkBg: "#0f3057", darkText: "#93c5fd" },
  Stable: { lightBg: "#f0f9ff", lightText: "#0369a1", darkBg: "#0a1f33", darkText: "#7dd3fc" },
  "Low Stock": { lightBg: "#e0f2fe", lightText: "#0284c7", darkBg: "#0c2238", darkText: "#38bdf8" },
  Critical: { lightBg: "#f5faff", lightText: "#1e40af", darkBg: "#112240", darkText: "#818cf8" },
};

export default function BranchesOverview() {
  const { darkmode } = useAppTranslations();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setBranches(mockBranches);
      setLoading(false);
    }, 1000);
  }, []);

  const bgContainer = darkmode ? "#1f1f1f" : "#ffffff";
  const textColor = darkmode ? "#ffffff" : "#000000";

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fa-IR").format(value) + " ریال";

  const renderTag = (value) => {
    const tone = blueScale[value] || blueScale.Operational;

    return (
      <Tag
        variant={false}
        style={{
          backgroundColor: darkmode ? tone.darkBg : tone.lightBg,
          color: darkmode ? tone.darkText : tone.lightText,
          borderRadius: 6,
          fontWeight: 500,
          paddingInline: 10,
        }}
      >
        {value}
      </Tag>
    );
  };

  const columns = [
    { align: "center", title: "نمایندگی", dataIndex: "name" },
    { align: "center", title: "شهر", dataIndex: "city" },
    { align: "center", title: "وضعیت شعبه", dataIndex: "branchStatus", render: renderTag },
    { align: "center", title: "وضعیت انبار", dataIndex: "warehouseStatus", render: renderTag },
    { align: "center", title: "موجودی نقدی", dataIndex: "cashBalance", render: formatCurrency },
    { align: "center", title: "ارزش انبار", dataIndex: "inventoryValue", render: formatCurrency },
    { align: "center", title: "طلب مشتریان", dataIndex: "receivable", render: formatCurrency },
    { align: "center", title: "بدهی تمویل‌کنندگان", dataIndex: "payable", render: formatCurrency },
    { align: "center", title: "فروش ماه جاری", dataIndex: "salesThisMonth", render: formatCurrency },
    { align: "center", title: "خرید ماه جاری", dataIndex: "purchaseThisMonth", render: formatCurrency },
    { align: "center", title: "تعداد رسیدها", dataIndex: "receiptsCount" },
    { align: "center", title: "تعداد پرداخت‌ها", dataIndex: "paymentsCount" },
    { align: "center", title: "آخرین تراکنش", dataIndex: "lastTransaction", render: (val) => dayjs(val).format("YYYY-MM-DD") },
    { align: "center", title: "تاریخ ایجاد", dataIndex: "createdAt", render: (val) => dayjs(val).format("YYYY-MM-DD") },
  ];

  return (
    <div style={{ marginTop: 16 }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Popover
            content="نمای تحلیلی کامل هر شعبه شامل وضعیت عملیاتی، مالی، انبار و فعالیت اسناد."
            placement="top"
          >
            <Card
            size="small"
              title="نمای جامع نمایندگی‌ها"
              style={{
                backgroundColor: bgContainer,
                color: textColor,
                borderRadius: 8,
                 padding: 16
              }}
            >
              {loading ? (
                <Spin />
              ) : (
                <Table
                  columns={columns}
                  dataSource={branches}
                  pagination={false}
                  size="small"
                  rowKey="key"
                  bordered
                  scroll={{ x: 1600 }}
                />
              )}
            </Card>
          </Popover>
        </Col>
      </Row>
    </div>
  );
}