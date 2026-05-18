// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Statistic, Spin, Popover, } from "antd";
import dynamic from "next/dynamic";
import { useAppTranslations } from '@/hooks/use-app-translations';

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

// داده نمونه
const mockAccounts = [
  { key: 1, account: "Cash", balance: 12000, type: "Current Asset" },
  { key: 2, account: "Bank", balance: 30000, type: "Current Asset" },
  { key: 3, account: "Short Term Investment", balance: 15000, type: "Current Asset" },
  { key: 4, account: "Fixed Deposit", balance: 5000, type: "Non-current Asset" },
  { key: 5, account: "Accounts Payable", balance: 10000, type: "Current Liability" },
];

const CashLiquidity = () => {
  const { darkmode } = useAppTranslations();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setData(mockAccounts);
      setLoading(false);
    }, 1000);
  }, []);


  const totalCash = data.filter(a => a.type.includes("Asset")).reduce((sum, item) => sum + item.balance, 0);
  const totalLiabilities = data.filter(a => a.type.includes("Liability")).reduce((sum, item) => sum + item.balance, 0);


  const chartSeries = [totalCash, totalLiabilities];
  const chartLabels = ["Cash", "Liabilities"];
  const chartColors = ['#7FB3FF', '#4A90E2']; // رنگ آبی ملایم

  const chartOptions = {
    chart: { type: 'donut', toolbar: { show: false } },
    labels: chartLabels,
    colors: chartColors,
    legend: { position: 'bottom', labels: { colors: darkmode ? '#e0e0e0' : '#000' } },
    tooltip: { y: { formatter: val => `$ ${val.toLocaleString()}` } },
    plotOptions: {
      pie: {
        donut: {
          size: '60%',
          labels: {
            show: true,
            total: { show: true, label: 'Total', formatter: () => `$ ${totalCash + totalLiabilities}` }
          }
        }
      }
    },
    theme: { mode: darkmode ? 'dark' : 'light' },
    responsive: [{
      breakpoint: 480,
      options: { chart: { width: 200 }, legend: { position: 'bottom' } }
    }]
  };

  const columns = [
    { align:'center', title: 'Account', dataIndex: 'account', key: 'account' },
    { align:'center', title: 'Balance', dataIndex: 'balance', key: 'balance', render: val => `$ ${val.toLocaleString()}` },
    { align:'center', title: 'Type', dataIndex: 'type', key: 'type' }
  ];

const popoverTexts = {
  totalCash: `
جمع نقدی شامل پول صندوق و حساب‌های بانکی است.
مطالبات مشتری (پول نسیه) در این عدد نیست.
  `,
  totalLiabilities: "جمع بدهی‌های کوتاه‌مدت که باید پرداخت شوند",
  currentRatio: "دارایی جاری نسبت به بدهی جاری برای توانایی پرداخت",
  cashRatio: "میزان نقد واقعی برای پوشش بدهی‌ها",
  table: "لیست حساب‌ها و میزان نقدینگی و تراکنش‌ها",
  chart: "روند نقدینگی ماهانه برای پیش‌بینی وضعیت آینده",
};
  const bgContainer = darkmode ? '#1f1f1f' : '#fff';
  const textColor = darkmode ? '#fff' : '#000';

  return (
    <div >
      {/* KPI Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} >
          <Popover content={popoverTexts.totalCash} placement="top">
    <Card size="small" style={{ backgroundColor: bgContainer, color: textColor }}>
      <Statistic
        title="Total Cash"
        value={totalCash}
        prefix="$ "
        style={{ color: textColor }}
      />
    </Card>
  </Popover>
        </Col>
        <Col xs={24} sm={12} >
          <Popover content={popoverTexts.totalLiabilities} placement="top">
            <Card size="small" style={{ backgroundColor: bgContainer, color: textColor }}>
              <Statistic title="Total Liabilities" value={totalLiabilities} prefix="$ " style={{ color: textColor }} />
            </Card>
          </Popover>
        </Col>
     
      </Row>

  
      {/* Table & Donut Chart */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Popover content={popoverTexts.table} placement="top">
            <Card size="small" title="Cash Accounts" style={{ height: '100%', backgroundColor: bgContainer, color: textColor }}>
              {loading ? <Spin /> : <Table columns={columns} dataSource={data}  
              bordered
              size="small" pagination={false} rowKey="key" />}
            </Card>
          </Popover>
        </Col>
        <Col xs={24} md={12}>
          <Popover content={popoverTexts.chart} placement="top">
            <Card title="Cash vs Liabilities" style={{ backgroundColor: bgContainer, color: textColor }}>
              {loading ? <Spin /> : <ReactApexChart options={chartOptions} series={chartSeries} type="donut" height={300} />}
            </Card>
          </Popover>
        </Col>
      </Row>
    </div>
  );
};

export default CashLiquidity;