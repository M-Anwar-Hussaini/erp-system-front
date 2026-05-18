// @ts-nocheck
import React from "react";
import { Table, Tag } from "antd";

const formatCurrency = (val, currency = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(val || 0);
  } catch {
    return `${currency} ${val}`;
  }
};

const TransferTable = ({ transactions = [], loading = false }) => {
  const columns = [
    { title: "From", dataIndex: "fromWallet", align: "center" },
    { title: "To", dataIndex: "toWallet", align: "center" },
    {
      title: "Amount",
      dataIndex: "amount",
      align: "center",
      render: (val, r) => formatCurrency(val, r.currency),
    },
    { title: "Date", dataIndex: "date", align: "center" },
    { title: "Note", dataIndex: "note", align: "center" },
    {
      title: "Status",
      dataIndex: "status",
      align: "center",
      filters: [
        { text: "Pending", value: "Pending" },
        { text: "Approved", value: "Approved" },
        { text: "Rejected", value: "Rejected" },
        { text: "Completed", value: "Completed" },
      ],
      onFilter: (value, record) => record.status === value,
      render: (s) => {
        const color =
          s === "Approved" || s === "Completed"
            ? "green"
            : s === "Pending"
              ? "orange"
              : "red";
        return <Tag color={color}>{s}</Tag>;
      },
    },
  ];

  return (
    <Table
      rowKey="id"
      size="small"
      bordered
      loading={loading}
      columns={columns}
      dataSource={transactions}
      pagination={{ pageSize: 8 }}
    />
  );
};

export default TransferTable;
