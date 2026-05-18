// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Spin, Popover } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';

// داده نمونه
const mockData = {
  totalPurchases: 500000,
  cashPurchases: 300000,
  creditPurchases: 200000,
  receiptsFromCompanies: 400000,
  cashCollectionsFromCredit: 150000,
};

export default function PurchasesSalesOverview() {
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
    { align:'center', title: "شرح", dataIndex: "label", key: "label" },
    { align:'center', title: "مبلغ (AFN)", dataIndex: "value", key: "value", render: val => val.toLocaleString() },
  ];

  const tableData = data ? [
    { key: 1, label: "مجموع خرید", value: data.totalPurchases },
    { key: 2, label: "مجموع خرید نقدی", value: data.cashPurchases },
    { key: 3, label: "مجموع خرید قرضه", value: data.creditPurchases },
    { key: 4, label: "مجموع رسید به شرکت‌ها", value: data.receiptsFromCompanies },
    { key: 5, label: "مجموع گرفت قرض نقده", value: data.cashCollectionsFromCredit },
  ] : [];

  const popoverTexts = {
    totalPurchases: "جمع کل خریدهای انجام شده در دوره.",
    cashPurchases: "مبلغ خریدهایی که بصورت نقد پرداخت شده است.",
    creditPurchases: "مبلغ خریدهایی که بصورت قسطی یا قرضی انجام شده است.",
    receiptsFromCompanies: "مجموع وجوه دریافت شده از شرکت‌ها.",
    cashCollectionsFromCredit:  "مجموعه گرفت قرض نقده"};

  return (
    <div className="w-full" >
      <Card title="خلاصه خرید" style={{ backgroundColor: bgContainer, color: textColor }}>
        {loading ? <Spin /> : (
          <Table
            columns={columns.map(col => ({
              ...col,
              render: (text, record) => (
                <Popover
                  content={popoverTexts[record.key === 1 ? 'totalPurchases' :
                                        record.key === 2 ? 'cashPurchases' :
                                        record.key === 3 ? 'creditPurchases' :
                                        record.key === 4 ? 'receiptsFromCompanies' :
                                        'cashCollectionsFromCredit']}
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