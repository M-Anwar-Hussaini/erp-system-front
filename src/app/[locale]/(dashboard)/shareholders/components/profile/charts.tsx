// @ts-nocheck
"use client";
// @ts-nocheck

// ================================ imports ============================
import React, { useState, useEffect } from "react";
import { Card, Spin, Popover } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import dynamic from "next/dynamic";
// ApexCharts must be dynamically imported for Next.js SSR
const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });
// ========================== end of imports ==========================

// ============================ Chart Component ============================
// Purpose: Show shareholder's shares and transaction summary visually
// UI: Ant Design Card, Recharts, popovers, loading/error states, responsive
// ACCA: Visualizing shares and transactions helps in quick financial analysis

// Sample data (replace with backend integration as needed)
const sampleSharesLabels = ["برداشت", "مفادی سهامدار"];

export default function Charts({ analytics }) {
  const length = analytics.transactions[2].profit.length;
  const withdrawlength = analytics.transactions[1].withdrawn.length;
  console.log("Charts component received analytics:",analytics.transactions[1]);
  const sampleTransactions = {
    months: [analytics.transactions[2].profit[length-1].date,analytics.transactions[2].profit[length-2].date,analytics.transactions[2].profit[length-3].date,analytics.transactions[2].profit[length-4].date],
    profit: [analytics.transactions[2].profit[length-1].amount,analytics.transactions[2].profit[length-2].amount,analytics.transactions[2].profit[length-3].amount,analytics.transactions[2].profit[length-4].amount],
    drawings: [analytics.transactions[1].withdrawn[withdrawlength-1].amount,analytics.transactions[1].withdrawn[withdrawlength-2].amount,analytics.transactions[1].withdrawn[withdrawlength-3].amount,analytics.transactions[1].withdrawn[withdrawlength-4].amount,],
  };
  const sampleShares = [analytics.profit, analytics.drawings ]; // For pie chart
  
  const sampleBalance = [analytics.transactions[2].profit[length-1].amount,analytics.transactions[2].profit[length-2].amount,analytics.transactions[2].profit[length-3].amount,analytics.transactions[2].profit[length-4].amount]; // Cumulative balance for line chart

  // State for loading and error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // In real use, fetch data from backend here
  useEffect(() => {
    setLoading(false);
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-40">
        <Spin />
      </div>
    );
  if (error) return <div className="text-red-500">خطا در بارگذاری نمودار</div>;

  // Pie chart config (ApexCharts)
  const pieOptions = {
    chart: { type: "pie" },
    labels: sampleSharesLabels,
    legend: { position: "bottom", fontFamily: "inherit" },
    dataLabels: { enabled: true },
    colors: ["#1677ff", "#13c2c2"],
    tooltip: { y: { formatter: (val) => `${val} سهم` } },
  };

  // Bar chart config (ApexCharts)
  const barOptions = {
    chart: { type: "bar", stacked: false },
    xaxis: { categories: sampleTransactions.months },
    legend: { position: "bottom", fontFamily: "inherit" },
    colors: ["#1677ff", "#faad14"],
    tooltip: { y: { formatter: (val) => `${val} تراکنش` } },
    plotOptions: {
      bar: { borderRadius: 4, columnWidth: "40%" },
    },
    
  };

  // Line chart config (ApexCharts)
  const lineOptions = {
    chart: { type: "line" },
    xaxis: { categories: sampleTransactions.months },
    legend: { position: "bottom", fontFamily: "inherit" },
    colors: ["#52c41a"],
    tooltip: { y: { formatter: (val) => `${val} مجموع` } },
    stroke: { curve: "smooth", width: 3 },
    markers: { size: 5 },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full ">
      {/* Pie Chart: Shareholder Shares */}
      <Card
        title={
          <span className="font-bold flex items-center gap-2">
            ترکیب سهام
            <Popover content="این نمودار نسبت سهام نقدی و غیرنقدی را نشان می‌دهد">
              <InfoCircleOutlined className="text-blue-400" />
            </Popover>
          </span>
        }
        
        bodyStyle={{ height: 320 }}
      >
        <div className="w-full h-72">
          <ApexChart
            options={pieOptions}
            series={sampleShares}
            type="pie"
            width="100%"
            height="100%"
          />
        </div>
      </Card>

      {/* Bar Chart: Transactions by Month */}
      <Card
        title={
          <span className="font-bold flex items-center gap-2">
            تراکنش‌های ماهانه
            <Popover content="این نمودار خرید و فروش سهام را در ماه‌های مختلف نشان می‌دهد">
              <InfoCircleOutlined className="text-blue-400" />
            </Popover>
          </span>
        }
        
        bodyStyle={{ height: 320 }}
      >
        <div className="w-full h-72">
          <ApexChart
            options={barOptions}
            series={[
              { name: "مفاد", data: sampleTransactions.profit },
              { name: "برداشت", data: sampleTransactions.drawings },
            ]}
            type="bar"
            width="100%"
            height="100%"
          />
        </div>
      </Card>

      {/* Line Chart: Cumulative Balance */}
      <Card
        title={
          <span className="font-bold flex items-center gap-2">
            روند مجموع دارایی
            <Popover content="این نمودار روند مجموع دارایی سهامدار را در طول ماه‌ها نشان می‌دهد">
              <InfoCircleOutlined className="text-blue-400" />
            </Popover>
          </span>
        }
        
        bodyStyle={{ height: 320 }}
      >
        <div className="w-full h-72">
          <ApexChart
            options={lineOptions}
            series={[{ name: "مجموع دارایی", data: sampleBalance }]}
            type="line"
            width="100%"
            height="100%"
          />
        </div>
      </Card>
    </div>
  );
}
