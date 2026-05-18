// @ts-nocheck
'use client';
// @ts-nocheck

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Card, Typography, Select, Row, Col, DatePicker } from 'antd';
import dayjs from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

// ApexCharts بدون SSR
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const InventoryTrendReport = () => {
  // داده نمونه برای موجودی و ارزش موجودی در طول زمان
  const initialData = [
    {
      product: 'iPhone 12',
      trend: [
        { date: '2025-01-01', stock: 50, value: 50000 },
        { date: '2025-02-01', stock: 45, value: 45000 },
        { date: '2025-03-01', stock: 30, value: 30000 },
        { date: '2025-04-01', stock: 20, value: 20000 },
        { date: '2025-05-01', stock: 10, value: 10000 },
      ],
    },
    {
      product: 'Samsung S10',
      trend: [
        { date: '2025-01-01', stock: 40, value: 32000 },
        { date: '2025-02-01', stock: 35, value: 28000 },
        { date: '2025-03-01', stock: 25, value: 20000 },
        { date: '2025-04-01', stock: 15, value: 12000 },
        { date: '2025-05-01', stock: 5, value: 4000 },
      ],
    },
  ];

  const [selectedProduct, setSelectedProduct] = useState(initialData[0].product);
  const [dateRange, setDateRange] = useState(null);

  const filteredData = useMemo(() => {
    const productData = initialData.find((p) => p.product === selectedProduct);
    if (!productData) return [];

    if (!dateRange) return productData.trend;

    const [start, end] = dateRange;
    return productData.trend.filter((item) => {
      const d = dayjs(item.date);
      return d.isAfter(start.subtract(1, 'day')) && d.isBefore(end.add(1, 'day'));
    });
  }, [selectedProduct, dateRange]);

  // سری و گزینه‌های ApexChart
  const chartSeries = [
    {
      name: 'Stock',
      type: 'line',
      data: filteredData.map((item) => item.stock),
    },
    {
      name: 'Value',
      type: 'line',
      data: filteredData.map((item) => item.value),
    },
  ];

  const chartOptions = {
    chart: {
      type: 'line',
      height: 350,
      toolbar: { show: true },
    },
    stroke: { width: [3, 3] },
    xaxis: {
      categories: filteredData.map((item) => dayjs(item.date).format('YYYY-MM-DD')),
      title: { text: 'Date' },
    },
    yaxis: [
      { title: { text: 'Stock (Units)' } },
      { opposite: true, title: { text: 'Value ($)' } },
    ],
    tooltip: { shared: true },
    legend: { position: 'top' },
    colors: ['#1890ff', '#52c41a'],
  };

  return (
    <Card style={{ borderRadius: 12 ,width:"100%"}} title="گزارش روند موجودی و ارزش" >
      {/* Filters */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8}>
          <Select
            size="small"
            value={selectedProduct}
            onChange={setSelectedProduct}
            style={{ width: '100%' }}
          >
            {initialData.map((p) => (
              <Select.Option key={p.product} value={p.product}>
                {p.product}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col xs={24} sm={12} md={12}>
          <RangePicker
            size="small"
            style={{ width: '100%' }}
            onChange={setDateRange}
            allowClear
          />
        </Col>
      </Row>

      {/* Chart */}
      <Chart options={chartOptions} series={chartSeries} type="line" height={350} />
    </Card>
  );
};

export default InventoryTrendReport;
