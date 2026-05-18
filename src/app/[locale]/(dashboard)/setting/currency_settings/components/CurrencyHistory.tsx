// @ts-nocheck
// CurrencyHistory.jsx
// Component for displaying currency rate history

import React, { useState, useEffect } from "react";
import { Table, Typography, Spin, Alert } from "antd";
import { fetchCurrencyHistory } from "../services/currencyService";

const { Title } = Typography;

const CurrencyHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await fetchCurrencyHistory();
        setHistory(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  const columns = [
    {
      title: "کد ارز",
      dataIndex: "code",
      key: "code",
    },
    {
      title: "نام ارز",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "نرخ قبلی",
      dataIndex: "oldRate",
      key: "oldRate",
    },
    {
      title: "نرخ جدید",
      dataIndex: "newRate",
      key: "newRate",
    },
    {
      title: "تاریخ تغییر",
      dataIndex: "date",
      key: "date",
      render: (date) => new Date(date).toLocaleString("fa-IR"),
    },
  ];

  if (loading) {
    return <Spin size="large" />;
  }

  if (error) {
    return (
      <Alert
        message="خطا در بارگذاری تاریخچه"
        description={error}
        type="error"
      />
    );
  }

  return (
    <div>
      <Title level={4}>تاریخچه نرخ ارزها</Title>
      <Table
        dataSource={history}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
};

export default CurrencyHistory;
