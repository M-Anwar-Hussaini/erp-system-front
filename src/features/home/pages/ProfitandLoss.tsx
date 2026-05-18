// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState } from "react";
import { Table, Typography, Popover, Row, Col, Tabs, Select, Card } from "antd";
import dynamic from "next/dynamic";
import "antd/dist/reset.css";

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

// Sample dynamic P&L data generator with Afghan-friendly Popovers
const generatePLData = (factor = 1) => [
  { key: "1", name: "Revenue", amount: 150000 * factor, desc: "مجموع عواید شرکت در این دوره" },
  { key: "2", name: "Cost of Sales", amount: 60000 * factor, desc: "هزینه‌های مستقیم تولید کالا یا خدمات" },
  { key: "3", name: "Gross Profit", amount: 90000 * factor, desc: "عواید منهای هزینه‌های مستقیم" },
  { key: "4", name: "Operating Expenses", amount: 40000 * factor, desc: "هزینه‌های غیرمستقیم عملیاتی شرکت" },
  { key: "5", name: "Net Profit", amount: 50000 * factor, desc: "سود خالص پس از کسر تمام هزینه‌ها" },
];

// Mapping tabs to selectors
const periodSelectors = {
  monthly: [
    "January","February","March","April","May","June","July","August","September","October","November","December"
  ],
  quarterly: ["Q1","Q2","Q3","Q4"],
  halfYearly: ["H1","H2"],
  yearly: [],
};

const columns = [
  {
    title: "Item",
    dataIndex: "name",
    key: "name",
    render: (text, record) => (
      <Popover content={record.desc} placement="topLeft">
        <span style={{ cursor: "help", textDecoration: "underline dotted" }}>{text}</span>
      </Popover>
    ),
  },
  {
    title: "Amount (؋)",
    dataIndex: "amount",
    key: "amount",
    render: (amount) => `؋${amount.toLocaleString()}`,
  },
];

const ProfitAndLoss = () => {
  const [year, setYear] = useState("2026");
  const [period, setPeriod] = useState("monthly");
  const [subPeriod, setSubPeriod] = useState(
    periodSelectors[period] && periodSelectors[period].length > 0 ? periodSelectors[period][0] : ""
  );

  // Demo factor to simulate changing values over time
  const factor =
    1 + (parseInt(year) - 2026) * 0.1 +
    (periodSelectors[period].indexOf(subPeriod) || 0) * 0.05;
  const plData = generatePLData(factor);

  const totalRevenue = plData.find((item) => item.name === "Revenue")?.amount || 0;
  const grossProfit = plData.find((item) => item.name === "Gross Profit")?.amount || 0;
  const netProfit = plData.find((item) => item.name === "Net Profit")?.amount || 0;

  // Chart showing Net Profit over time
  const chartOptions = {
    chart: { type: "area", toolbar: { show: false }, zoom: { enabled: false } },
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 3 },
    xaxis: {
      categories: periodSelectors[period].length > 0 ? periodSelectors[period] : ["Current Period"]
    },
    yaxis: { labels: { formatter: (val) => `؋${val.toLocaleString()}` } },
    tooltip: { y: { formatter: (val) => `؋${val.toLocaleString()}` } },
    colors: ["#1E90FF"], // آبی ملایم
    grid: { borderColor: "#e0e0e0" },
    markers: { 
      size: 5, 
      colors: ["#1E90FF"], 
      strokeColors: "#1E90FF", 
      hover: { size: 7 } 
    },
  };

  const chartSeries = [
    {
      name: "Net Profit",
      data:
        periodSelectors[period].length > 0
          ? periodSelectors[period].map((_, idx) => plData.find(item => item.name === "Net Profit").amount * (1 + idx*0.05))
          : [netProfit],
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <Title level={3} style={{ textAlign: "center", marginBottom: "20px" }}>
        داشبورد سود و زیان
      </Title>

      {/* Tabs */}
      <Tabs
        activeKey={period}
        onChange={(key) => {
          setPeriod(key);
          setSubPeriod(
            periodSelectors[key] && periodSelectors[key].length > 0
              ? periodSelectors[key][0]
              : ""
          );
        }}
        type="card"
        style={{ marginBottom: "20px" }}
      >
        <TabPane tab="ماهانه" key="monthly" />
        <TabPane tab="فصلی" key="quarterly" />
        <TabPane tab="نیم‌سال" key="halfYearly" />
        <TabPane tab="سالانه" key="yearly" />
      </Tabs>

      {/* Filters */}
      <Row gutter={[16, 16]} style={{ marginBottom: "20px" }} align="middle">
        <Col>
          <Popover content="سال مالی انتخاب شده" placement="topLeft">
            <Text strong>انتخاب سال:</Text>
          </Popover>
        </Col>
        <Col>
          <Select value={year} style={{ width: 120 }} onChange={setYear}>
            <Option value="2024">2024</Option>
            <Option value="2025">2025</Option>
            <Option value="2026">2026</Option>
          </Select>
        </Col>

        {periodSelectors[period] && periodSelectors[period].length > 0 && (
          <>
            <Col>
              <Popover content="دوره مالی برای مشاهده جزئیات" placement="topLeft">
                <Text strong>
                  {period === "monthly"
                    ? "انتخاب ماه:"
                    : period === "quarterly"
                    ? "انتخاب فصل:"
                    : "انتخاب نیمه:"}
                </Text>
              </Popover>
            </Col>
            <Col>
              <Select
                value={subPeriod}
                style={{ width: 150 }}
                onChange={setSubPeriod}
              >
                {periodSelectors[period].map((p) => (
                  <Option key={p} value={p}>
                    {p}
                  </Option>
                ))}
              </Select>
            </Col>
          </>
        )}
      </Row>

      {/* Summary Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: "20px" }}>
        <Col xs={24} sm={8}>
          <Card>
            <Popover content="کل عواید شرکت در این دوره" placement="topLeft">
              <Text strong>عواید</Text>
            </Popover>
            <Title level={4} style={{ margin: 0 }}>
              ؋{totalRevenue.toLocaleString()}
            </Title>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Popover content="سود ناخالص = عواید منهای هزینه‌های مستقیم" placement="topLeft">
              <Text strong>سود ناخالص</Text>
            </Popover>
            <Title level={4} style={{ margin: 0 }}>
              ؋{grossProfit.toLocaleString()}
            </Title>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Popover content="سود خالص = سود ناخالص منهای هزینه‌های عملیاتی" placement="topLeft">
              <Text strong>سود خالص</Text>
            </Popover>
            <Title level={4} style={{ margin: 0, color: "#32cd32" }}>
              ؋{netProfit.toLocaleString()}
            </Title>
          </Card>
        </Col>
      </Row>

      {/* Table + Chart */}
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card>
            <Popover content="جزئیات هر آیتم سود و زیان" placement="topLeft">
              <Title level={4}>جزئیات سود و زیان</Title>
            </Popover>
            <Table
              columns={columns}
              dataSource={plData}
              pagination={false}
              size="middle"
              rowClassName={(record) =>
                record.name === "Net Profit" ? "net-profit-row" : ""
              }
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card>
            <Popover content="نمودار سود خالص بر اساس دوره انتخاب شده" placement="topLeft">
              <Title level={4}>سود خالص بر اساس زمان</Title>
            </Popover>
            <Chart
              options={chartOptions}
              series={chartSeries}
              type="area"
              height={265}
            />
          </Card>
        </Col>
      </Row>

      <style jsx>{`
        .net-profit-row {
          font-weight: bold;
          color: #32cd32;
        }
        span[style*="cursor: help"] {
          color: #1e90ff;
        }
      `}</style>
    </div>
  );
};

export default ProfitAndLoss;