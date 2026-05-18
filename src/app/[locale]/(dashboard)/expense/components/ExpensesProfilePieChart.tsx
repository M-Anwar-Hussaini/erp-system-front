// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useMemo } from "react";
import dynamic from "next/dynamic";

// بارگذاری ApexCharts به صورت داینامیک
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function ExpenseDonutChart() {
  // =========================
  // داده‌های نمونه هزینه
  // =========================
  const expenses = [
    { id: 1, group: "معاش کارمندان", amount: 5000 },
    { id: 2, group: "کرایه دفتر", amount: 2000 },
    { id: 3, group: "معاش کارمندان", amount: 3000 },
    { id: 4, group: "تبلیغات", amount: 1500 },
    { id: 5, group: "کرایه دفتر", amount: 1000 },
    { id: 6, group: "برق", amount: 2500 },
    { id: 7, group: "لوازم اداری", amount: 1200 },
    { id: 8, group: "سفر کاری", amount: 3500 },
    { id: 9, group: "تعمیرات", amount: 800 },
    { id: 10, group: "آب و برق", amount: 900 },
    { id: 11, group: "تبلیغات دیجیتال", amount: 2700 },
  ];

  // =========================
  // جمع‌بندی بر اساس گروه
  // =========================
  const groupSummary = useMemo(() => {
    const summary = {};
    expenses.forEach((exp) => {
      if (!summary[exp.group]) summary[exp.group] = 0;
      summary[exp.group] += exp.amount;
    });
    return Object.keys(summary).map((group) => ({
      group,
      total: summary[group],
    }));
  }, [expenses]);

  const series = groupSummary.map((item) => item.total);
  const labels = groupSummary.map((item) => item.group);

  // =========================
  // تنظیمات نمودار Donut با رنگ‌های ملایم آبی
  // =========================
  const options = {
    chart: {
      type: "donut",
    },
    labels: labels,
    colors: [
      "#cce6ff",
      "#99ccff",
      "#66b3ff",
      "#3399ff",
      "#007fff",
      "#3399cc",
      "#66b3cc",
      "#99ccff",
      "#cce6ff",
      "#e6f2ff",
    ],
    legend: {
      position: "top",
      fontSize: "9px",
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val.toFixed(1)}%`,
    },
    tooltip: {
      y: {
        formatter: (val) => `${val.toLocaleString()} افغانی`,
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: { width: 200 },
          legend: { position: "bottom" },
        },
      },
    ],
  };

  return (
    <div style={{ maxWidth: "500px" }} className="flex items-center justify-center flex-col h-full">
      <Chart options={options} series={series} type="donut" height={350} />
    </div>
  );
}
