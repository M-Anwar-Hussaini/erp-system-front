// @ts-nocheck
"use client";
// @ts-nocheck


// Withdrawal columns (for برداشت‌ها tab)
const withdrawalColumns = [
  {
    title: "تاریخ",
    dataIndex: "date",
    key: "date",
    filterSearch: true,
    filters: [
      { text: "1403/01/20", value: "1403/01/20" },
      { text: "1403/02/05", value: "1403/02/05" },
    ],
    onFilter: (value, record) => record.date.includes(value),
  },
  {
    title: "مبلغ (افغانی)",
    dataIndex: "amount",
    key: "amount",
    sorter: (a, b) => a.amount - b.amount,
  },
  {
    title: "روش برداشت",
    dataIndex: "method",
    key: "method",
    filters: [
      { text: "بانکی", value: "بانکی" },
      { text: "نقدی", value: "نقدی" },
    ],
    onFilter: (value, record) => record.method === value,
  },
  {
    title: "وضعیت",
    dataIndex: "status",
    key: "status",
    filters: [
      { text: "تکمیل", value: "تکمیل" },
      { text: "در انتظار", value: "در انتظار" },
    ],
    onFilter: (value, record) => record.status === value,
    render: (text) => (
      <Tag color={text === "تکمیل" ? "green" : "gold"}>{text}</Tag>
    ),
  },
];

// ================================ imports ============================
import React, { useState } from "react";
import { Tabs, Table, Input, Button, Popover, Space, Tag } from "antd";
import { SearchOutlined, InfoCircleOutlined, PlusCircleOutlined } from "@ant-design/icons";
// ========================== end of imports ==========================

// ============================ Table Data (Sample) ============================
// Replace with backend data integration as needed
const sampleTransactions = [
  { key: 1, date: "1403/01/10", type: "خرید", amount: 10000, status: "تکمیل" },
  {
    key: 2,
    date: "1403/01/15",
    type: "فروش",
    amount: 5000,
    status: "در انتظار",
  },
  { key: 3, date: "1403/02/01", type: "خرید", amount: 20000, status: "تکمیل" },
];
const sampleWithdrawals = [
  {
    key: 1,
    date: "1403/01/20",
    amount: 3000,
    method: "بانکی",
    status: "تکمیل",
  },
  {
    key: 2,
    date: "1403/02/05",
    amount: 2000,
    method: "نقدی",
    status: "در انتظار",
  },
];
const sampleInvestments = [
  {
    key: 1,
    date: "1403/01/05",
    amount: 15000,
    source: "افزودن سرمایه اولیه",
    status: "تکمیل",
  },
];
const sampleDividends = [
  {
    key: 1,
    date: "1403/01/12",
    period: "سه‌ماهه اول",
    amount: 1200,
    status: "پرداخت شده",
  },
];
const sampleTransfers = [
  { key: 1, date: "1403/01/18", to: "علی احمدی", shares: 10, status: "تکمیل" },
];
const sampleLoans = [
  {
    key: 1,
    date: "1403/01/25",
    amount: 5000,
    type: "وام کوتاه‌مدت",
    status: "در حال بازپرداخت",
  },
];

// ============================ Table Columns ============================
const transactionColumns = [
  {
    title: "تاریخ",
    dataIndex: "date",
    key: "date",
    filterSearch: true,
    filters: [
      { text: "1403/01/10", value: "1403/01/10" },
      { text: "1403/01/15", value: "1403/01/15" },
    ],
    onFilter: (value, record) => record.date.includes(value),
  },
  {
    title: "نوع معامله",
    dataIndex: "type",
    key: "type",
    filters: [
      { text: "خرید", value: "خرید" },
      { text: "فروش", value: "فروش" },
    ],
    onFilter: (value, record) => record.type === value,
    render: (text) => (
      <Tag color={text === "خرید" ? "blue" : "orange"}>{text}</Tag>
    ),
  },
  {
    title: "مبلغ (افغانی)",
    dataIndex: "amount",
    key: "amount",
    sorter: (a, b) => a.amount - b.amount,
  },
  {
    title: "وضعیت",
    dataIndex: "status",
    key: "status",
    filters: [
      { text: "تکمیل", value: "تکمیل" },
      { text: "در انتظار", value: "در انتظار" },
    ],
    onFilter: (value, record) => record.status === value,
    render: (text) => (
      <Tag color={text === "تکمیل" ? "green" : "gold"}>{text}</Tag>
    ),
  },
];

const dividendColumns = [
  {
    title: "تاریخ",
    dataIndex: "date",
    key: "date",
    filterSearch: true,
    filters: [{ text: "1403/01/12", value: "1403/01/12" }],
    onFilter: (value, record) => record.date.includes(value),
  },
  {
    title: "دوره",
    dataIndex: "period",
    key: "period",
    filters: [{ text: "سه‌ماهه اول", value: "سه‌ماهه اول" }],
    onFilter: (value, record) => record.period === value,
  },
  {
    title: "مبلغ (افغانی)",
    dataIndex: "amount",
    key: "amount",
    sorter: (a, b) => a.amount - b.amount,
  },
  {
    title: "وضعیت",
    dataIndex: "status",
    key: "status",
    filters: [{ text: "پرداخت شده", value: "پرداخت شده" }],
    onFilter: (value, record) => record.status === value,
    render: (text) => (
      <Tag color={text === "پرداخت شده" ? "green" : "gold"}>{text}</Tag>
    ),
  },
];
const transferColumns = [
  {
    title: "تاریخ",
    dataIndex: "date",
    key: "date",
    filterSearch: true,
    filters: [{ text: "1403/01/18", value: "1403/01/18" }],
    onFilter: (value, record) => record.date.includes(value),
  },
  {
    title: "انتقال به",
    dataIndex: "to",
    key: "to",
  },
  {
    title: "تعداد سهام",
    dataIndex: "shares",
    key: "shares",
    sorter: (a, b) => a.shares - b.shares,
  },
  {
    title: "وضعیت",
    dataIndex: "status",
    key: "status",
    filters: [{ text: "تکمیل", value: "تکمیل" }],
    onFilter: (value, record) => record.status === value,
    render: (text) => (
      <Tag color={text === "تکمیل" ? "green" : "gold"}>{text}</Tag>
    ),
  },
];
const loanColumns = [
  {
    title: "تاریخ",
    dataIndex: "date",
    key: "date",
    filterSearch: true,
    filters: [{ text: "1403/01/25", value: "1403/01/25" }],
    onFilter: (value, record) => record.date.includes(value),
  },
  {
    title: "مبلغ (افغانی)",
    dataIndex: "amount",
    key: "amount",
    sorter: (a, b) => a.amount - b.amount,
  },
  {
    title: "نوع وام",
    dataIndex: "type",
    key: "type",
    filters: [{ text: "وام کوتاه‌مدت", value: "وام کوتاه‌مدت" }],
    onFilter: (value, record) => record.type === value,
  },
  {
    title: "وضعیت",
    dataIndex: "status",
    key: "status",
    filters: [{ text: "در حال بازپرداخت", value: "در حال بازپرداخت" }],
    onFilter: (value, record) => record.status === value,
    render: (text) => (
      <Tag color={text === "در حال بازپرداخت" ? "orange" : "green"}>{text}</Tag>
    ),
  },
];

const investmentColumns = [
  {
    title: "تاریخ",
    dataIndex: "date",
    key: "date",
    filterSearch: true,
    filters: [{ text: "1403/01/05", value: "1403/01/05" }],
    onFilter: (value, record) => record.date.includes(value),
  },
  {
    title: "مبلغ (افغانی)",
    dataIndex: "amount",
    key: "amount",
    sorter: (a, b) => a.amount - b.amount,
  },
  {
    title: "منبع",
    dataIndex: "source",
    key: "source",
    filters: [{ text: "افزودن سرمایه اولیه", value: "افزودن سرمایه اولیه" }],
    onFilter: (value, record) => record.source === value,
  },
  {
    title: "وضعیت",
    dataIndex: "status",
    key: "status",
    filters: [{ text: "تکمیل", value: "تکمیل" }],
    onFilter: (value, record) => record.status === value,
    render: (text) => (
      <Tag color={text === "تکمیل" ? "green" : "gold"}>{text}</Tag>
    ),
  },
];

const otherColumns = [
  {
    title: "تاریخ",
    dataIndex: "date",
    key: "date",
    filterSearch: true,
    filters: [{ text: "1403/01/12", value: "1403/01/12" }],
    onFilter: (value, record) => record.date.includes(value),
  },
  {
    title: "شرح",
    dataIndex: "desc",
    key: "desc",
  },
  {
    title: "مبلغ (افغانی)",
    dataIndex: "amount",
    key: "amount",
    sorter: (a, b) => a.amount - b.amount,
  },
];

// ============================ Main Component ============================
export default function ProfileTable() {
  // State for search (optional, for advanced filtering)
  const [searchText, setSearchText] = useState("");

  // Tab items
  const tabItems = [
    {
      key: "transactions",
      label: (
        <span>
          معاملات
          <Popover content="لیست خرید و فروش سهام">
            <InfoCircleOutlined className="mx-1 text-blue-400" />
          </Popover>
        </span>
      ),
      children: (
        <Table
          columns={transactionColumns}
          dataSource={sampleTransactions}
          bordered
          size="small"
          pagination={{ pageSize: 5 }}
          className="bg-white"
        />
      ),
    },
    {
      key: "withdrawals",
      label: (
        <span>
          برداشت‌ها
          <Popover content="لیست برداشت‌های سهامدار">
            <InfoCircleOutlined className="mx-1 text-blue-400" />
          </Popover>
        </span>
      ),
      children: (
        <Table
          columns={withdrawalColumns}
          dataSource={sampleWithdrawals}
          bordered
          size="small"
          pagination={{ pageSize: 5 }}
          className="bg-white"
        />
      ),
    },
    {
      key: "investments",
      label: (
        <span>
          افزودن سرمایه
          <Popover content="لیست افزودن سرمایه توسط سهامدار">
            <InfoCircleOutlined className="mx-1 text-blue-400" />
          </Popover>
        </span>
      ),
      children: (
        <Table
          columns={investmentColumns}
          dataSource={sampleInvestments}
          bordered
          size="small"
          pagination={{ pageSize: 5 }}
          className="bg-white"
        />
      ),
    },
    {
      key: "dividends",
      label: (
        <span>
          سود سهام
          <Popover content="پرداخت سود سهام به سهامدار (ACCA: Dividend)">
            <InfoCircleOutlined className="mx-1 text-blue-400" />
          </Popover>
        </span>
      ),
      children: (
        <Table
          columns={dividendColumns}
          dataSource={sampleDividends}
          bordered
          size="small"
          pagination={false}
        />
      ),
    },
  ];

  // UI: Ant Design Tabs with tables and filters
  return (
    <div className="my-5">
      <Tabs defaultActiveKey="transactions" items={tabItems}  type="line" size="large" centered />
    </div>
  );
}
