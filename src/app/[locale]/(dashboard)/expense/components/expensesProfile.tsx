// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useMemo } from "react";
import { Table, Tag } from "antd";

export default function ExpenseProfileTable() {
  // =========================
  // MOCK EXPENSE DATA
  // =========================
  const expenses = [
    { id: 1, group: "معاش کارمندان", amount: 5000 },
    { id: 2, group: "کرایه دفتر", amount: 2000 },
    { id: 3, group: "معاش کارمندان", amount: 3000 },
    { id: 4, group: "تبلیغات", amount: 1500 },
    { id: 5, group: "کرایه دفتر", amount: 1000 },
    { id: 6, group: "برق", amount: 20 },
    { id: 7, group: "لوازم اداری", amount: 1200 },
    { id: 8, group: "سفر کاری", amount: 3500 },
    { id: 9, group: "تعمیرات", amount: 800 },
    { id: 10, group: "آب و برق", amount: 900 },
    { id: 11, group: "تبلیغات دیجیتال", amount: 2700 },
  ];

  // =========================
  // GROUP SUMMARY CALCULATION
  // =========================
  const groupSummary = useMemo(() => {
    const summary = {};

    expenses.forEach((exp) => {
      if (!summary[exp.group]) {
        summary[exp.group] = { total: 0, count: 0 };
      }
      summary[exp.group].total += exp.amount;
      summary[exp.group].count += 1;
    });

    // تبدیل به آرایه
    const arr = Object.keys(summary).map((group) => ({
      group,
      total: summary[group].total,
      count: summary[group].count,
    }));

    // محاسبه جمع کل برای درصدها
    const totalAll = arr.reduce((s, it) => s + it.total, 0) || 0;

    // بازگرداندن آرایه با فیلد درصد و مرتب سازی نزولی بر اساس مجموع
    return arr
      .map((item) => ({
        ...item,
        percent: totalAll === 0 ? 0 : (item.total / totalAll) * 100,
      }))
      .sort((a, b) => b.total - a.total);
  }, [expenses]);

  const grandTotal = groupSummary.reduce((sum, item) => sum + item.total, 0);

  // =========================
  // TABLE COLUMNS
  // =========================
  const columns = [
    {
      title: "گروپ",
      dataIndex: "group",
      key: "group",
      align: "center",
      // اضافه کردن گزینه‌های فیلتر بر اساس گروپ‌ها
      filters: groupSummary.map((item) => ({
        text: item.group,
        value: item.group,
      })),
      onFilter: (value, record) => record.group === value,
      filterSearch: true,
      render: (text) => <Tag color="blue">{text}</Tag>,
    },

    {
      title: "مجموع مصرف",
      dataIndex: "total",
      align: "center",
      key: "total",
      sorter: (a, b) => a.total - b.total,
      render: (value) => `${value.toLocaleString()} افغانی`,
    },
    {
      title: "درصد از کل",
      dataIndex: "percent",
      key: "percent",
      align: "center",
      render: (value) => `${value.toFixed(2)}%`,
    },
  ];

  return (
    <div className=" mb-4">
      <Table
        size="small"
        dataSource={groupSummary}
        columns={columns}
        bordered
        rowKey="group"
        style={{
          // width: "420px",
          height: "440px",
          maxHeight: "750px",
          overflowY: "auto",
        }}
        pagination={false}
        summary={() => (
          <Table.Summary.Row>
            <Table.Summary.Cell index={0}>
              <b>جمع کل</b>
            </Table.Summary.Cell>

            <Table.Summary.Cell index={1}>
              {grandTotal.toLocaleString()} افغانی
            </Table.Summary.Cell>

            <Table.Summary.Cell index={2}>
              <b>100%</b>
            </Table.Summary.Cell>
          </Table.Summary.Row>
        )}
      />
    </div>
  );
}
