// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Spin, Popover } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';

// داده نمونه فروش
const mockData = {
  totalSales: 600000,
  cashSales: 400000,
  creditSales: 200000,
  receiptsFromCustomers: 350000,
  cashCollectionsFromCreditSales: 120000,
};

export default function SalesOverview() {
  const { darkmode } = useAppTranslations();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  const bgContainer = darkmode ? '#1f1f1f' : '#fff';
  const textColor = darkmode ? '#fff' : '#000';

  const columns = [
    {align:"center", title: "شرح", dataIndex: "label", key: "label" },
    {align:"center", title: "مبلغ (AFN)", dataIndex: "value", key: "value", align: "right", render: val => val.toLocaleString() },
  ];

  const tableData = data ? [
    { key: 1, label: "مجموع فروش", value: data.totalSales },
    { key: 2, label: "فروش نقدی", value: data.cashSales },
    { key: 3, label: "فروش نسیه / قسطی", value: data.creditSales },
    { key: 4, label: "وصول از مشتریان", value: data.receiptsFromCustomers },
    { key: 5, label: "مجموع قرض نقده دادیم", value: data.cashCollectionsFromCreditSales },
  ] : [];

  const popoverTexts = {
    totalSales: "جمع کل فروش‌های انجام شده در دوره.",
    cashSales: "مبلغ فروش‌هایی که بصورت نقد دریافت شده است.",
    creditSales: "مبلغ فروش‌هایی که بصورت نسیه یا قسطی انجام شده است.",
    receiptsFromCustomers: "مجموع وجوه دریافت شده از مشتریان بابت فروش‌ها.",
    cashCollectionsFromCreditSales: "مجموع قرض نقده که ما دادیم",
  };

  return (
    <div className="w-full" >
      <Card title="خلاصه فروش" style={{ backgroundColor: bgContainer, color: textColor }}>
        {loading ? <Spin /> : (
          <Table
            columns={columns.map(col => ({
              ...col,
              render: (text, record) => (
                <Popover
                  content={popoverTexts[record.key === 1 ? 'totalSales' :
                                        record.key === 2 ? 'cashSales' :
                                        record.key === 3 ? 'creditSales' :
                                        record.key === 4 ? 'receiptsFromCustomers' :
                                        'cashCollectionsFromCreditSales']}
                  placement="top"
                >
                  <span style={{ cursor: "pointer" }}>{col.render ? col.render(text) : text}</span>
                </Popover>
              )
            }))}
            dataSource={tableData}
            pagination={false}
            bordered
            size="small"
            rowKey="key"
          />
        )}
      </Card>
    </div>
  );
}