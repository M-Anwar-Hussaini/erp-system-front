// @ts-nocheck
"use client";
// @ts-nocheck
import React from "react";
import { Table, Checkbox, Tag, Tooltip } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

/*
  TransactionsTable
  Props:
    - transactions: array
    - loading: boolean
    - selectedRowKeys: array of ids
    - onSelectChange: function(selectedRowKeys)
    - page, pageSize, total
    - onPageChange(page, pageSize)
    - onTableChange(pagination, filters, sorter)
    - onConfirmToggle(transactionId, checked)
*/
const TransactionsTable = ({
  transactions,
  loading,
  selectedRowKeys = [],
  onSelectChange = () => {},
  page = 1,
  pageSize = 10,
  total = 0,
  onPageChange = () => {},
  onTableChange = () => {},
  onConfirmToggle = () => {},
}) => {
  const columns = [
    { title: "تاریخ", dataIndex: "date", key: "date", sorter: true },
    {
      title: "شرح",
      dataIndex: "description",
      key: "description",
      sorter: true,
    },
    {
      title: (
        <span>
          Debit{" "}
          <Tooltip title="اگر پول داخل شرکت آمد، اینجا بنویس">
            <InfoCircleOutlined className="ml-2" />
          </Tooltip>
        </span>
      ),
      dataIndex: "debit",
      key: "debit",
      sorter: true,
      render: (v) => <span>{(v || 0).toLocaleString()}</span>,
    },
    {
      title: (
        <span>
          Credit{" "}
          <Tooltip title="اگر پول خارج شد، اینجا بنویس">
            <InfoCircleOutlined className="ml-2" />
          </Tooltip>
        </span>
      ),
      dataIndex: "credit",
      key: "credit",
      sorter: true,
      render: (v) => <span>{(v || 0).toLocaleString()}</span>,
    },
    {
      title: "Running Balance",
      dataIndex: "runningBalance",
      key: "runningBalance",
      sorter: true,
      render: (v) => <span>{(v || 0).toLocaleString()}</span>,
    },
    {
      title: "Matched",
      key: "matched",
      render: (text, record) =>
        record.matched ? (
          <Tag color="green">Matched</Tag>
        ) : (
          <Tag>Unmatched</Tag>
        ),
    },
    {
      title: "Match",
      key: "confirm",
      render: (text, record) => (
        <Checkbox
          checked={!!record.matched}
          onChange={(e) => onConfirmToggle(record.id, e.target.checked)}
        />
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  return (
    <Table
      dataSource={transactions}
      columns={columns}
      rowKey="id"
      loading={loading}
      rowSelection={rowSelection}
      pagination={{ current: page, pageSize, total, showSizeChanger: true }}
      onChange={onTableChange}
      scroll={{ x: 900 }}
    />
  );
};

export default TransactionsTable;
