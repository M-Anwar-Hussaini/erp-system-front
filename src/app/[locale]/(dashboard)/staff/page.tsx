// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import { Card, Row, Col, Statistic, Table, Tag } from "antd";
import {
  DollarOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { MOCK_STAFF, DEPARTMENTS } from "./data/mockStaff";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

function formatDate(str) {
  if (!str) return "—";
  try {
    return new Date(str).toLocaleDateString(undefined, { dateStyle: "medium" });
  } catch {
    return str;
  }
}

function formatCurrency(amount, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export default function StaffFinancePage() {
  const salaryRows = useMemo(
    () =>
      MOCK_STAFF.map((s) => {
        const tax = Math.round(s.salary * 0.12);
        const benefits = Math.round(s.salary * 0.06);
        const net = s.salary - tax + benefits;
        return {
          key: s.id,
          staffId: s.id,
          fullName: s.fullName,
          department: s.department,
          salary: s.salary,
          currency: s.currency,
          tax,
          benefits,
          net,
          joinDate: s.joinDate,
        };
      }),
    []
  );

  const totals = useMemo(() => {
    return salaryRows.reduce(
      (acc, row) => {
        acc.totalBase += row.salary;
        acc.totalTax += row.tax;
        acc.totalBenefits += row.benefits;
        acc.totalNet += row.net;
        return acc;
      },
      { totalBase: 0, totalTax: 0, totalBenefits: 0, totalNet: 0 }
    );
  }, [salaryRows]);

  const departmentDistribution = useMemo(() => {
    const map = {};
    salaryRows.forEach((row) => {
      const deptMeta = DEPARTMENTS.find((d) => d.value === row.department);
      const key = deptMeta?.label || row.department;
      if (!map[key]) map[key] = 0;
      map[key] += row.salary;
    });
    const labels = Object.keys(map);
    const values = labels.map((l) => map[l]);
    return { labels, values };
  }, [salaryRows]);

  const payrollTrendData = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const factor = 0.94 + i * 0.02;
      months.push({
        x: d.getTime(),
        y: Math.round(totals.totalNet * factor),
      });
    }
    return months;
  }, [totals.totalNet]);

  const payrollTrendOptions = {
    chart: {
      id: "staff-payroll-trend",
      type: "area",
      height: 350,
      zoom: { autoScaleYaxis: true },
      toolbar: { show: false },
    },
    dataLabels: { enabled: false },
    markers: { size: 0, style: "hollow" },
    xaxis: {
      type: "datetime",
      tickAmount: 6,
    },
    tooltip: {
      x: { format: "MMM yyyy" },
      y: {
        formatter: (val) => formatCurrency(val),
      },
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0,
        stops: [0, 100],
      },
    },
  };

  const payrollTrendSeries = [
    {
      name: "Total Net Payroll",
      data: payrollTrendData,
    },
  ];

  const departmentDonutOptions = {
    chart: { type: "donut" },
    labels: departmentDistribution.labels,
    legend: {
      position: "bottom",
      fontSize: "11px",
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val.toFixed(1)}%`,
    },
    tooltip: {
      y: {
        formatter: (val) => formatCurrency(val),
      },
    },
  };

  const departmentDonutSeries = departmentDistribution.values;

  const columns = [
    {
      title: "Employee",
      dataIndex: "fullName",
      key: "fullName",
    },
    {
      title: "Staff ID",
      dataIndex: "staffId",
      key: "staffId",
      width: 110,
    },
    {
      title: "Department",
      dataIndex: "department",
      key: "department",
      render: (d) => {
        const dept = DEPARTMENTS.find((x) => x.value === d);
        return <Tag color="blue">{dept?.label || d}</Tag>;
      },
    },
    {
      title: "Base Salary",
      dataIndex: "salary",
      key: "salary",
      render: (v, row) => formatCurrency(v, row.currency),
    },
    {
      title: "Tax",
      dataIndex: "tax",
      key: "tax",
      render: (v, row) => formatCurrency(v, row.currency),
    },
    {
      title: "Benefits",
      dataIndex: "benefits",
      key: "benefits",
      render: (v, row) => formatCurrency(v, row.currency),
    },
    {
      title: "Net Salary",
      dataIndex: "net",
      key: "net",
      render: (v, row) => formatCurrency(v, row.currency),
    },
    {
      title: "Join Date",
      dataIndex: "joinDate",
      key: "joinDate",
      width: 130,
      render: (d) => formatDate(d),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
    

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0 text-gray-800">
          Staff Finance Overview
        </h1>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card
            size="small"
            className="border-0 shadow-sm bg-gradient-to-br from-indigo-50 to-white"
          >
            <Statistic
              title={<span className="text-gray-600">Total Staff</span>}
              value={MOCK_STAFF.length}
              prefix={<TeamOutlined className="text-indigo-500" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            size="small"
            className="border-0 shadow-sm bg-gradient-to-br from-emerald-50 to-white"
          >
            <Statistic
              title={<span className="text-gray-600">Total Base Payroll</span>}
              value={totals.totalBase}
              formatter={(v) => formatCurrency(v)}
              prefix={<DollarOutlined className="text-emerald-500" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            size="small"
            className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-white"
          >
            <Statistic
              title={<span className="text-gray-600">Total Tax</span>}
              value={totals.totalTax}
              formatter={(v) => formatCurrency(v)}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            size="small"
            className="border-0 shadow-sm bg-gradient-to-br from-slate-50 to-white"
          >
            <Statistic
              title={<span className="text-gray-600">Total Net Payroll</span>}
              value={totals.totalNet}
              formatter={(v) => formatCurrency(v)}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            size="small"
            className="border-0 "
            title="Net Payroll Trend (Last 6 Months)"
          >
            <Chart
              options={payrollTrendOptions}
              series={payrollTrendSeries}
              type="area"
              height={310}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card
            size="small"
            className="border-0 "
            title="Payroll by Department"
          >
            <Chart
              options={departmentDonutOptions}
              series={departmentDonutSeries}
              type="donut"
              height={320}
            />
          </Card>
        </Col>
      </Row>

      <Card
        size="small"
        className="border-0 shadow-sm"
        title="Staff Salary Balance Sheet"
      >
        <Table
          size="middle"
          rowKey="key"
          dataSource={salaryRows}
          pagination={false}
          columns={columns}
        />
      </Card>
    </div>
  );
}

