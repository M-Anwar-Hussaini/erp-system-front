// @ts-nocheck
import React, { useMemo } from "react";
import Chart from "react-apexcharts";
import { Divider } from "antd";

export default function ProfitLossSnapshotMonth() {
  // ۳۰ روز ماه
  const days = Array.from({ length: 30 }, (_, i) => `روز ${i + 1}`);

  // داده نمونه روزانه
  const revenue = Array.from({ length: 30 }, () => Math.floor(4000 + Math.random() * 2000));
  const expenses = Array.from({ length: 30 }, () => Math.floor(2000 + Math.random() * 1500));

  const netProfit = useMemo(() => {
    return revenue.map((rev, i) => rev - expenses[i]);
  }, [revenue, expenses]);

  const series = [
    { name: "درآمد", type: "area", data: revenue },
    { name: "هزینه", type: "area", data: expenses },
    { name: "سود خالص", type: "line", data: netProfit },
  ];

  const options = {
    chart: { type: "line", stacked: false, toolbar: { show: false } },
    stroke: { width: [2, 2, 2], curve: "smooth" },
    colors: ["#3B82F6", "#EF4444", "#10B981"], // آبی، قرمز، سبز
    dataLabels: { enabled: false },
    fill: {
      type: ["gradient", "gradient", "solid"],
      gradient: {
        shade: "light",
        type: "vertical",
        shadeIntensity: 0.5,
        opacityFrom: 0.8, // بالا پررنگ‌تر
        opacityTo: 0.2,   // پایین کم‌رنگ‌تر
        stops: [0, 100],
      },
    },
    xaxis: { categories: days },
    yaxis: { title: { text: "مقدار (AFN)" } },
    tooltip: { shared: true, intersect: false },
    legend: { position: "top" },
  };

  return (
    <div className="w-full p-4">
      <Divider titlePlacement="left">صورت مفاد و هزینه (۳۰ روز اخیر)</Divider>
      <Chart options={options} series={series} height={400} width="100%" />
    </div>
  );
}