// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Spin, Popover, Tag } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';
import dayjs from "dayjs";

const mockTasks = [
  { key: 1, task: "تایید فاکتور خرید 123", type: "Purchase", dueDate: "2026-03-01" },
  { key: 2, task: "بررسی پرداخت مشتری A", type: "Receivable", dueDate: "2026-03-02" },
  { key: 3, task: "پرداخت بدهی Supplier X", type: "Payable", dueDate: "2026-02-28" },
  { key: 4, task: "تایید رسید انبار", type: "Inventory", dueDate: "2026-03-01" },
  { key: 5, task: "ثبت حقوق کارمندان", type: "Payroll", dueDate: "2026-03-05" },
  { key: 6, task: "بررسی کمبود نقدینگی", type: "Finance", dueDate: "2026-03-03" },
  { key: 7, task: "پیگیری دریافت از مشتری B", type: "Receivable", dueDate: "2026-02-27" },
  { key: 8, task: "تایید سفارش فروش", type: "Sales", dueDate: "2026-03-04" },
  { key: 9, task: "بررسی درخواست مرجوعی", type: "Returns", dueDate: "2026-03-02" },
  { key: 10, task: "اعلان بدهی سررسید شده", type: "Payable", dueDate: "2026-03-01" },
];

// طیف آبی (ملایم تا تیره)
const blueScale = {
  Purchase:   { light: "#e6f4ff", dark: "#102a43", textLight: "#0958d9", textDark: "#69b1ff" },
  Receivable: { light: "#dbeafe", dark: "#0f3057", textLight: "#1d4ed8", textDark: "#93c5fd" },
  Payable:    { light: "#eff6ff", dark: "#0b2545", textLight: "#2563eb", textDark: "#60a5fa" },
  Inventory:  { light: "#f0f9ff", dark: "#0a1f33", textLight: "#0369a1", textDark: "#7dd3fc" },
  Payroll:    { light: "#e0f2fe", dark: "#0c2238", textLight: "#0284c7", textDark: "#38bdf8" },
  Finance:    { light: "#f5faff", dark: "#112240", textLight: "#1e40af", textDark: "#818cf8" },
  Sales:      { light: "#e8f3ff", dark: "#0d2748", textLight: "#2563eb", textDark: "#60a5fa" },
  Returns:    { light: "#edf5ff", dark: "#0e2a47", textLight: "#1d4ed8", textDark: "#93c5fd" },
};

export default function OpenTasksAlerts() {
  const { darkmode } = useAppTranslations();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setTasks(mockTasks.slice(0, 10));
      setLoading(false);
    }, 1000);
  }, []);

  const bgContainer = darkmode ? "#1f1f1f" : "#ffffff";
  const textColor = darkmode ? "#ffffff" : "#000000";

  const columns = [
    {
      align: 'center',
      title: "وظیفه",
      dataIndex: "task",
      key: "task",
    },
    {
      align: 'center',
      title: "نوع",
      dataIndex: "type",
      key: "type",
      render: (type) => {
        const tone = blueScale[type] || blueScale.Purchase;

        const style = {
          backgroundColor: darkmode ? tone.dark : tone.light,
          color: darkmode ? tone.textDark : tone.textLight,
          border: "none",
          borderRadius: 6,
          fontWeight: 500,
          paddingInline: 10,
        };

        return (
          <Tag style={style} variant={false}>
            {type}
          </Tag>
        );
      },
    },
    {
      align: 'center',
      title: "تاریخ موعد",
      dataIndex: "dueDate",
      key: "dueDate",
      render: (val) => dayjs(val).format("YYYY-MM-DD"),
    },
  ];

  return (
    <div style={{ marginTop: 16 }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Popover
            content="۱۰ وظیفه باز آخر با نمایش نوع در طیف آبی با درجات مختلف."
            placement="top"
          >
            <Card
            size="small"
              title="وظایف باز و هشدارها"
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
                  dataSource={tasks}
                  pagination={false}
                  size="small"
                  rowKey="key"
                  bordered
                />
              )}
            </Card>
          </Popover>
        </Col>
      </Row>
    </div>
  );
}