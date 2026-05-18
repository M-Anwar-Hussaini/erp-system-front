// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useRef } from "react";
import {
  Table,
  Typography,
  Popover,
  Row,
  Col,
  Tabs,
  Select,
  Card,
  Alert,
  Button,
  Tooltip,
  Tour,
} from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import "antd/dist/reset.css";

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

// Sample with intentional trial balance error
const generateTrialBalance = (factor = 1) => [
  { key: "1", name: "صندوق", received: 50000 * factor, spent: 0, desc: "پول نقد موجود در شرکت" },
  { key: "2", name: "حساب‌های دریافتنی", received: 30000 * factor, spent: 0, desc: "پول‌هایی که مشتریان باید پرداخت کنند" },
  { key: "3", name: "فروش", received: 0, spent: 70000 * factor, desc: "درآمد حاصل از فروش کالا یا خدمات" },
  { key: "4", name: "سرمایه", received: 0, spent: 5000 * factor, desc: "سرمایه صاحبان شرکت — ***در اینجا کم ثبت شده تا خطا ایجاد شود***" },
];

const periodSelectors = {
  monthly: ["January","February","March","April","May","June","July","August","September","October","November","December"],
  quarterly: ["Q1","Q2","Q3","Q4"],
  halfYearly: ["H1","H2"],
  yearly: [],
};

const TrialBalance = () => {
  const [year, setYear] = useState("2026");
  const [period, setPeriod] = useState("monthly");
  const [subPeriod, setSubPeriod] = useState(periodSelectors[period][0]);
  const [tourOpen, setTourOpen] = useState(false);
  const tourRef = useRef();

  const factor =
    1 + (parseInt(year) - 2026) * 0.1 +
    (periodSelectors[period].indexOf(subPeriod) || 0) * 0.05;

  const data = generateTrialBalance(factor);

  const totalReceived = data.reduce((sum, acc) => sum + acc.received, 0);
  const totalSpent = data.reduce((sum, acc) => sum + acc.spent, 0);

  const columns = [
    {
      title: (
        <span>
          حساب&nbsp;
          <Tooltip title="نام حساب‌ها">
            <InfoCircleOutlined id="tour-account-header" style={{ color: "#1890ff" }} />
          </Tooltip>
        </span>
      ),
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <Popover content={record.desc} placement="topLeft">
          <span style={{ cursor: "help", textDecoration: "underline dotted" }}>{text}</span>
        </Popover>
      ),
    },
    {
      title: "وارد شده (؋)",
      dataIndex: "received",
      key: "received",
      render: (val) => `؋${val.toLocaleString()}`,
    },
    {
      title: "خرج شده (؋)",
      dataIndex: "spent",
      key: "spent",
      render: (val) => `؋${val.toLocaleString()}`,
    },
  ];

  const tourSteps = [
    {
      title: "راهنمای تراز آزمایشی",
      description: "این گزارش کل حساب‌ها را نشان می‌دهد. دفاتر شما باید تراز باشند.",
      target: () => document.querySelector("#tour-account-header"),
    },
    {
      title: "فیلتر سال و دوره",
      description: "اینجا می‌توانید سال و دوره مالی را انتخاب کنید تا گزارش تغییر کند.",
      target: () => document.querySelector("#tour-year-filter"),
    },
    {
      title: "جمع کل",
      description: "این جمع کل «وارد شده» و «خرج شده» را نشان می‌دهد. باید برابر باشد.",
      target: () => document.querySelector("#tour-summary-row"),
    },
    {
      title: "هشدار خطا",
      description: "اگر جمع‌ها برابر نباشند، اینجا پیام خطا نمایش داده می‌شود.",
      target: () => document.querySelector("#tour-error-alert"),
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <Title level={3} style={{ textAlign: "center", marginBottom: "10px" }}>
        تراز آزمایشی (Trial Balance)  
          <InfoCircleOutlined  className="mx-3 w-4"  onClick={() => setTourOpen(true)}/>
      </Title>

   

      <Tabs
        activeKey={period}
        onChange={(key) => {
          setPeriod(key);
          setSubPeriod(periodSelectors[key][0] || "");
        }}
        type="card"
        style={{ marginBottom: "20px" }}
      >
        <TabPane tab="ماهانه" key="monthly" />
        <TabPane tab="فصلی" key="quarterly" />
        <TabPane tab="نیم‌سال" key="halfYearly" />
        <TabPane tab="سالانه" key="yearly" />
      </Tabs>

      <Row gutter={[16, 16]} style={{ marginBottom: "20px" }} align="middle">
        <Col>
          <Popover content="سال مالی گزارش" placement="topLeft">
            <Text strong id="tour-year-filter">انتخاب سال:</Text>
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
              <Popover content="دوره انتخابی برای گزارش" placement="topLeft">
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

    {totalReceived !== totalSpent ? (
  <Alert
    id="tour-error-alert"
    title="تراز آزمایشی متعادل نیست!"
    description={
      <>
        جمع «وارد شده» با جمع «خرج شده» برابر نیست. لطفاً موارد زیر را بررسی کنید:
        <ul style={{ margin: '5px 0 0 15px' }}>
          <li>آیا همه پول‌ها و هزینه‌ها ثبت شده‌اند؟</li>
          <li>آیا مبلغ سرمایه یا حساب‌ها به درستی وارد شده است؟</li>
          <li>اگر خطایی در ثبت حساب‌ها وجود دارد، آن را اصلاح کنید تا تراز برابر شود.</li>
        </ul>
      </>
    }
    type="error"
    showIcon
    style={{ marginBottom: "20px" }}
  />
) : (
  <Alert
    id="tour-success-alert"
    title="تراز آزمایشی متعادل است!"
    description={
      <>
        جمع «وارد شده» و جمع «خرج شده» برابر است. همه حساب‌ها درست ثبت شده‌اند.
      </>
    }
    type="success"
    showIcon
    style={{ marginBottom: "20px" }}
  />
)}

      <Card>
        <Table
          columns={columns}
          dataSource={data}
          pagination={false}
          size="middle"
          summary={() => (
            <Table.Summary.Row id="tour-summary-row">
              <Table.Summary.Cell>
                <Text strong>جمع کل</Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell>
                <Text strong>؋{totalReceived.toLocaleString()}</Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell>
                <Text strong>؋{totalSpent.toLocaleString()}</Text>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </Card>

      <Tour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        steps={tourSteps}
      />
    </div>
  );
};

export default TrialBalance;