// @ts-nocheck
'use client';
// @ts-nocheck

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Card, Typography, Select, Row, Col } from 'antd';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Option } = Select;

// ApexCharts بدون SSR
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const InventoryValueReport = () => {
  // ماه‌ها
  const months = Array.from({ length: 12 }, (_, i) =>
    dayjs().subtract(11 - i, 'month').format('MMM YYYY')
  );

  const [selectedMonths, setSelectedMonths] = useState(12);

  // داده نمونه: مجموع ارزش کل همه انبارها در هر ماه
  const totalValues = months.map(() => Math.floor(Math.random() * 200000 + 50000));

  // سری داده برای نمودار Area
  const chartSeries = [
    {
      name: 'Total Inventory Value',
      data: totalValues.slice(-selectedMonths),
    },
  ];

  const chartOptions = {
    chart: {
      type: 'area',
      toolbar: { show: true },
      zoom: { enabled: true },
    },
    stroke: { curve: 'smooth', width: 2 },
    fill: { opacity: 0.3 },
    xaxis: {
      categories: months.slice(-selectedMonths),
      title: { text: 'Month' },
    },
    yaxis: {
      title: { text: 'Total Inventory Value ($)' },
    },
    tooltip: {
      y: { formatter: (val) => `$${val.toLocaleString()}` },
    },
    colors: ['#1890ff'],
    legend: { position: 'top' },
    dataLabels: { enabled: true, formatter: (val) => `$${val.toLocaleString()}` },
    grid: { show: true },
  };

  return (
    <Card style={{ borderRadius: 12, width: '100%' }} title="گزارش ارزش کل موجودی" >

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Select
            value={selectedMonths}
            onChange={(val) => setSelectedMonths(Number(val))}
            style={{ width: '100%' }}
          >
            <Option value={6}>Last 6 Months</Option>
            <Option value={12}>Last 12 Months</Option>
          </Select>
        </Col>
      </Row>

      <Chart
        options={chartOptions}
        series={chartSeries}
        type="area"
        height={350}
      />
    </Card>
  );
};

export default InventoryValueReport;
