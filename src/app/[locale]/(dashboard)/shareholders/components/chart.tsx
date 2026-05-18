// @ts-nocheck
// Purpose: نمایش دو چارت برای سهام‌داران (Bar و Pie)
// فقط UI، داده‌ها از props می‌آید
"use client";
// Purpose: نمایش دو چارت برای سهام‌داران (Bar و Pie) با apexcharts-react
// فقط UI، داده‌ها از props می‌آید
import React from 'react';
import { Card } from 'antd';
import dynamic from 'next/dynamic';

// ApexCharts فقط سمت کلاینت اجرا می‌شود
const ApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

// توضیحات:
// barSeries: آرایه داده‌های Bar chart (مثلاً [{name: 'سهام', data: [100, 200]}])
// barCategories: لیبل‌های Bar chart (مثلاً ['علی', 'رضا'])
// pieSeries: آرایه داده‌های Pie chart (مثلاً [33, 67])
// pieLabels: لیبل‌های Pie chart (مثلاً ['علی', 'رضا'])
const ShareholdersCharts = ({
  barSeries = [],
  barCategories = [],
  pieSeries = [],
  pieLabels = [],
  loading = false,
  error = null
}) => {
  if (loading) return <div className="w-full text-center py-8">در حال بارگذاری...</div>;
  if (error) return <div className="w-full text-center text-red-500 py-8">خطا در دریافت اطلاعات</div>;


  // طیف رنگی آبی برای نمودارها
  const bluePalette = [
    '#1890ff', // blue
    '#40a9ff', // light blue
    '#69c0ff', // lighter blue
    '#91d5ff', // very light blue
    '#bae7ff', // pale blue
    '#e6f7ff'  // extra pale
  ];

  // تنظیمات Bar chart
  const barOptions = {
    chart: { type: 'bar', toolbar: { show: true } },
    xaxis: { categories: barCategories },
    dataLabels: { enabled: true },
    
    
    colors: bluePalette,
    grid: { borderColor: '#eee' },
    tooltip: { enabled: true }
  };

  // تنظیمات Pie chart
  const pieOptions = {
    labels: pieLabels,
    legend: { position: 'bottom' },
    colors: bluePalette,
type: 'donut',
    tooltip: { enabled: true }
  };

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card title="سهم هر شریک (Bar Chart)" className="">
        <ApexChart type="bar" series={barSeries} options={barOptions} height={300} />
      </Card>
      <Card title="درصد سهام شرکا (Donut Chart)" className="">
        <ApexChart type="donut" series={pieSeries} options={pieOptions} height={300} />
      </Card>
    </div>
  );
};

export default ShareholdersCharts;
