// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Statistic, Spin, Popover } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';
import dayjs from "dayjs";


// داده نمونه
const mockData = [
  { key: 1, name: "Customer A", type: "Receivable", balance: 15000, lastTransaction: "2026-02-28" },
  { key: 2, name: "Customer B", type: "Receivable", balance: 14000, lastTransaction: "2026-03-01" },
  { key: 3, name: "Customer C", type: "Receivable", balance: 12000, lastTransaction: "2026-01-20" },
  { key: 4, name: "Supplier X", type: "Payable", balance: 12000, lastTransaction: "2026-02-27" },
  { key: 5, name: "Supplier Y", type: "Payable", balance: 17000, lastTransaction: "2026-03-02" },
  { key: 6, name: "Supplier Z", type: "Payable", balance: 15000, lastTransaction: "2026-01-15" },
];

export default function ReceivablesPayables() {
  const { darkmode } = useAppTranslations();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  // محاسبات کل
  const totalReceivables = data.filter(d => d.type === "Receivable").reduce((sum, i) => sum + i.balance, 0);
  const totalPayables = data.filter(d => d.type === "Payable").reduce((sum, i) => sum + i.balance, 0);

  // overdue ۱۰ تا
  const overdueReceivables = data
    .filter(d => d.type === "Receivable")
    .sort((a, b) => dayjs(a.lastTransaction).valueOf() - dayjs(b.lastTransaction).valueOf())
    .slice(0, 10);

  const overduePayables = data
    .filter(d => d.type === "Payable")
    .sort((a, b) => dayjs(a.lastTransaction).valueOf() - dayjs(b.lastTransaction).valueOf())
    .slice(0, 10);

  const bgContainer = darkmode ? '#1f1f1f' : '#fff';
  const textColor = darkmode ? '#fff' : '#000';

  const columns = [
    { title: "Name", dataIndex: "name", key: "name" },
    { title: "Balance (AFN)", dataIndex: "balance", key: "balance", render: val => val.toLocaleString() },
    { title: "Last Transaction", dataIndex: "lastTransaction", key: "lastTransaction", render: val => dayjs(val).format("YYYY-MM-DD") },
  ];

  const popoverTexts = {
    receivables: "جمع کل پولی که مشتریان بدهکار هستند (مطالبات جاری).",
    payables: "جمع کل بدهی‌های کوتاه‌مدت به تامین‌کنندگان.",
    tableReceivables: "۱۰ مشتری که بیشترین مدت است پول خود را پرداخت نکرده‌اند.",
    tablePayables: "۱۰ تامین‌کننده که بیشترین مدت است بدهی خود را پرداخت نشده است.",
    chart: "نمودار مقایسه بدهی‌ها و طلب‌ها با توجه به دیرکرد."
  };



  return (
    <div style={{ marginTop: 16 }}>
      {/* کارت‌ها */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12}>
          <Popover content={popoverTexts.receivables} placement="top">
            <Card style={{ backgroundColor: bgContainer, color: textColor }}>
              <Statistic 
                title="Total Receivables" 
                value={totalReceivables} 
                style={{ color: textColor }} 
              />
            </Card>
          </Popover>
        </Col>
        <Col xs={24} sm={12}>
          <Popover content={popoverTexts.payables} placement="top">
            <Card style={{ backgroundColor: bgContainer, color: textColor }}>
              <Statistic 
                title="Total Payables" 
                value={totalPayables} 
                style={{ color: textColor }} 
              />
            </Card>
          </Popover>
        </Col>
      </Row>

    

      {/* جدول بدهکاران */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Popover content={popoverTexts.tableReceivables} placement="top">
            <Card title="Overdue Receivables" style={{ height: 400, backgroundColor: bgContainer, color: textColor }}>
              {loading ? <Spin /> : (
                <Table
                  columns={columns}
                  dataSource={overdueReceivables}
                  pagination={false}
                  size="small"
                  rowKey="key"
                />
              )}
            </Card>
          </Popover>
        </Col>
        <Col xs={24} md={12}>
          <Popover content={popoverTexts.tablePayables} placement="top">
            <Card title="Overdue Payables" style={{ height: 400, backgroundColor: bgContainer, color: textColor }}>
              {loading ? <Spin /> : (
                <Table
                  columns={columns}
                  dataSource={overduePayables}
                  pagination={false}
                  size="small"
                  rowKey="key"
                />
              )}
            </Card>
          </Popover>
        </Col>
      </Row>
    </div>
  );
}