// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState } from "react";
import { Card, Table, Row, Col, Typography, Divider, Select, Popover } from "antd";

const { Title, Text } = Typography;
const { Option } = Select;

/* =========================
   FINANCIAL PERIOD LIST
========================= */

const financialPeriods = [
  {
    id: "p1",
    name: "دوره اول ۱۴۰۴",
    start: "۱۴۰۴/۰۱/۰۱",
    end: "۱۴۰۴/۰۳/۳۱",
    data: {
      assets: [
        { key: 1, name: "نقد و بانک", amount: 30000000, description: "موجودی نقدی تا پایان دوره." },
        { key: 2, name: "حساب‌های دریافتنی", amount: 70000000, description: "مطالبات مشتریان." },
      ],
      liabilities: [
        { key: 3, name: "حساب‌های پرداختنی", amount: 40000000, description: "بدهی تامین‌کنندگان." },
      ],
      equity: [
        { key: 4, name: "سرمایه", amount: 60000000, description: "سرمایه ثبت‌شده." },
      ],
    },
  },
  {
    id: "p2",
    name: "دوره شش‌ماهه ۱۴۰۴",
    start: "۱۴۰۴/۰۱/۰۱",
    end: "۱۴۰۴/۰۶/۳۱",
    data: {
      assets: [
        { key: 1, name: "نقد و بانک", amount: 60000000, description: "موجودی نقدی." },
        { key: 2, name: "حساب‌های دریافتنی", amount: 120000000, description: "مطالبات." },
        { key: 3, name: "موجودی کالا", amount: 150000000, description: "موجودی انبار." },
      ],
      liabilities: [
        { key: 4, name: "حساب‌های پرداختنی", amount: 90000000, description: "بدهی‌ها." },
      ],
      equity: [
        { key: 5, name: "سرمایه", amount: 200000000, description: "سرمایه." },
        { key: 6, name: "سود انباشته", amount: 40000000, description: "سود ذخیره‌شده." },
      ],
    },
  },
  {
    id: "p3",
    name: "پایان سال ۱۴۰۴",
    start: "۱۴۰۴/۰۱/۰۱",
    end: "۱۴۰۴/۱۲/۲۹",
    data: {
      assets: [
        { key: 1, name: "نقد و بانک", amount: 54000000, description: "موجودی نقدی." },
        { key: 2, name: "حساب‌های دریافتنی", amount: 125000000, description: "مطالبات." },
        { key: 3, name: "موجودی کالا", amount: 210000000, description: "موجودی انبار." },
        { key: 4, name: "اموال و تجهیزات", amount: 480000000, description: "دارایی‌های ثابت." },
        { key: 5, name: "دارایی نامشهود", amount: 60000000, description: "دارایی غیرملموس." },
      ],
      liabilities: [
        { key: 6, name: "حساب‌های پرداختنی", amount: 83000000, description: "بدهی‌ها." },
        { key: 7, name: "وام‌ها", amount: 42000000, description: "تعهدات مالی." },
        { key: 8, name: "وام بلندمدت", amount: 190000000, description: "تعهدات بلندمدت." },
      ],
      equity: [
        { key: 9, name: "سرمایه", amount: 300000000, description: "سرمایه." },
        { key: 10, name: "سود انباشته", amount: 220000000, description: "سود ذخیره‌شده." },
        { key: 11, name: "سود سال جاری", amount: 74000000, description: "سود سال." },
      ],
    },
  },
];

/* =========================
   UTILITIES
========================= */

const formatCurrency = (value) =>
  new Intl.NumberFormat("fa-AF").format(value) + " افغانی";

const sum = (data) => data.reduce((acc, item) => acc + item.amount, 0);

/* =========================
   COMPONENT
========================= */

export default function BalanceSheet() {

  const [selectedPeriodId, setSelectedPeriodId] = useState("p3");
  const selectedPeriod = financialPeriods.find(p => p.id === selectedPeriodId);
  const { assets, liabilities, equity } = selectedPeriod.data;

  const totalAssets = sum(assets);
  const totalLiabilities = sum(liabilities);
  const totalEquity = sum(equity);
  const balanceCheck = totalAssets === (totalLiabilities + totalEquity);

  const columns = [
    {
      title: "شرح حساب",
      dataIndex: "name",
      render: (text, record) => (
        <Popover content={record.description} trigger="hover">
          <span style={{ cursor: "pointer", color: "inherit" }}>{text}</span>
        </Popover>
      ),
    },
    {
      title: "مبلغ",
      dataIndex: "amount",
      align: "right",
      render: (val) => formatCurrency(val),
    },
  ];

  const cardStyle = { height: "100%", display: "flex", flexDirection: "column" };

  return (
    <div style={{ padding: 24 }}>
      <Title level={3} style={{ textAlign: "center", marginBottom: 24 }}>ترازنامه</Title>

      {/* Period Selector */}
      <Card style={{ marginBottom: 24 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Text strong>انتخاب دوره مالی</Text>
            <div style={{ fontSize: 13, color: "#666" }}>
              از {selectedPeriod.start} الی {selectedPeriod.end}
            </div>
          </Col>

          <Col>
            <Select
              value={selectedPeriodId}
              onChange={setSelectedPeriodId}
              style={{ width: 260 }}
              stylespopup={{ maxHeight: 300, overflowY: "auto" }}
            >
              {financialPeriods.map(period => (
                <Option key={period.id} value={period.id}>
                  {period.name} ({period.start} - {period.end})
                </Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card title="دارایی‌ها" style={cardStyle}>
            <Table
              columns={columns}
              dataSource={assets}
              pagination={false}
              bordered
              size="small"
              summary={() => (
                <Table.Summary.Row>
                  <Table.Summary.Cell><b>جمع کل دارایی‌ها</b></Table.Summary.Cell>
                  <Table.Summary.Cell align="right"><b>{formatCurrency(totalAssets)}</b></Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="بدهی‌ها" style={cardStyle}>
            <Table
              columns={columns}
              dataSource={liabilities}
              pagination={false}
              bordered
              size="small"
              summary={() => (
                <Table.Summary.Row>
                  <Table.Summary.Cell><b>جمع کل بدهی‌ها</b></Table.Summary.Cell>
                  <Table.Summary.Cell align="right"><b>{formatCurrency(totalLiabilities)}</b></Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="حقوق صاحبان سهام" style={cardStyle}>
            <Table
              columns={columns}
              dataSource={equity}
              pagination={false}
              bordered
              size="small"
              summary={() => (
                <Table.Summary.Row>
                  <Table.Summary.Cell><b>جمع کل حقوق صاحبان سهام</b></Table.Summary.Cell>
                  <Table.Summary.Cell align="right"><b>{formatCurrency(totalEquity)}</b></Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Divider />

      <Card title="کنترل تراز" style={{ textAlign: "center" }}>
        <Popover
          content={balanceCheck
            ? "ترازنامه متوازن است، نیازی به اقدام نیست."
            : "خطا: جمع دارایی‌ها با جمع بدهی‌ها و حقوق صاحبان سهام برابر نیست. لطفاً ثبت‌ها را بررسی کنید."}
          trigger="hover"
        >
          <div style={{ fontSize: 16, marginBottom: 12 }}>
            <Text strong>{formatCurrency(totalAssets)}</Text>
            <Text style={{ margin: "0 8px" }}>=</Text>
            <Text strong>{formatCurrency(totalLiabilities)}</Text>
            <Text style={{ margin: "0 6px" }}>+</Text>
            <Text strong>{formatCurrency(totalEquity)}</Text>
          </div>
        </Popover>

        {balanceCheck ? (
          <Text type="success">ترازنامه متوازن است.</Text>
        ) : (
          <Text type="danger">اختلاف: {formatCurrency(Math.abs(totalAssets - (totalLiabilities + totalEquity)))}</Text>
        )}
      </Card>
    </div>
  );
}