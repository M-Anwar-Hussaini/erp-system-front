// @ts-nocheck
"use client";
// @ts-nocheck

import { useState, useRef } from "react";
import { Row, Col, Card, Statistic, Table, Popover, Button, Tour } from "antd";
import dynamic from "next/dynamic";
import { InfoCircleOutlined } from "@ant-design/icons";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function CashFlowDashboard() {

  const [openTour, setOpenTour] = useState(false);

  const kpiRef = useRef(null);
  const chartRef = useRef(null);
  const tableRef = useRef(null);

  const formatter = (v) => new Intl.NumberFormat().format(v);

  const openingBalance = 120000;
  const cashIn = 25000;
  const cashOut = 14000;
  const netCash = cashIn - cashOut;

  const today = new Date().toLocaleDateString();

  const chartOptions = {
    chart: { type: "bar", toolbar: { show: false } },
    xaxis: {
      categories: ["Jan","Feb","Mar","Apr","May","Jun"]
    }
  };

  const chartSeries = [
    { name: "Cash In", data: [40000,52000,48000,61000,72000,69000] },
    { name: "Cash Out", data: [30000,42000,35000,50000,48000,52000] }
  ];

  const columns = [
    { title: "Date", dataIndex: "date" },
    { title: "Description", dataIndex: "description" },
    { title: "Type", dataIndex: "type" },
    {
      title: "Amount",
      dataIndex: "amount",
      render: (v) => formatter(v)
    }
  ];

  const data = [
    {
      key:1,
      date:"2026-03-05",
      description:"Product Sale",
      type:"IN",
      amount:5000
    },
    {
      key:2,
      date:"2026-03-05",
      description:"Material Purchase",
      type:"OUT",
      amount:3000
    },
    {
      key:3,
      date:"2026-03-04",
      description:"Salary Payment",
      type:"OUT",
      amount:4000
    }
  ];

  const tourSteps = [
    {
      title: "Financial KPIs",
      description: "Key financial indicators showing the daily cash position.",
      target: () => kpiRef.current
    },
    {
      title: "Cash Flow Chart",
      description: "Visual comparison of monthly cash inflow and outflow.",
      target: () => chartRef.current
    },
    {
      title: "Transactions Table",
      description: "Recent cash transactions recorded in the system.",
      target: () => tableRef.current
    }
  ];

  return (
    <div >


<div className="flex items-center justify-end ">

      <Button
    type="primary"
    icon={<InfoCircleOutlined/>}
    onClick={() => setOpenTour(true)}
    style={{ marginBottom: 10 }}
    
    >
      help
      </Button>
      </div>

      <Tour
        open={openTour}
        onClose={() => setOpenTour(false)}
        steps={tourSteps}
      />

      {/* KPI Section */}

      <Row gutter={[40,40]} ref={kpiRef}>

        <Col xs={24} sm={12} lg={6}>
          <Popover content="Balance available at the beginning of the day.">
            <Card >
              <Statistic
                title={`Opening Balance (${today})`}
                value={openingBalance}
                formatter={formatter}
              />
            </Card>
          </Popover>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Popover content="Total cash received today from sales or payments.">
            <Card >
              <Statistic
                title="Cash In Today"
                value={cashIn}
                formatter={formatter}
              />
            </Card>
          </Popover>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Popover content="Total payments made today including purchases and expenses.">
            <Card >
              <Statistic
                title="Cash Out Today"
                value={cashOut}
                formatter={formatter}
              />
            </Card>
          </Popover>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Popover content="Net cash movement today (Cash In minus Cash Out).">
            <Card >
              <Statistic
                title="Net Cash Flow"
                value={netCash}
                formatter={formatter}
              />
            </Card>
          </Popover>
        </Col>

      </Row>

      {/* Chart Section */}

      <Row gutter={[40,40]} style={{ marginTop: 40 }} ref={chartRef}>

        <Col xs={24} lg={16}>
          <Card
            title="Monthly Cash Flow"
            extra={
              <Popover content="Monthly comparison of cash inflow and outflow.">
             <InfoCircleOutlined/>
              </Popover>
            }
          >
            <Chart
              options={chartOptions}
              series={chartSeries}
              type="bar"
              height={220}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Summary">

            <Statistic
              title="Total Cash In"
              value={250000}
              formatter={formatter}
            />

            <Statistic
              title="Total Cash Out"
              value={180000}
              formatter={formatter}
              style={{ marginTop: 24 }}
            />

            <Statistic
              title="Net Balance"
              value={70000}
              formatter={formatter}
              style={{ marginTop: 24 }}
            />

          </Card>
        </Col>

      </Row>

      {/* Table Section */}

      <Row style={{ marginTop: 40 }} ref={tableRef}>

        <Col span={24}>
          <Card
            title="Recent Cash Transactions"
            extra={
              <Popover content="Latest financial movements recorded in the system.">
              <InfoCircleOutlined/>
              </Popover>
            }
          >

            <Table
              columns={columns}
              dataSource={data}
              pagination={{ pageSize: 5 }}
              
              size="small"
              bordered
            />

          </Card>
        </Col>

      </Row>

    </div>
  );
}