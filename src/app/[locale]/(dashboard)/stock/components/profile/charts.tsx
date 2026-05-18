// @ts-nocheck
"use client";
// @ts-nocheck
import React from "react";
import { Row, Col, Card as AntCard } from "antd";
import dynamic from "next/dynamic";

// Dynamically import ApexCharts to avoid SSR issues
const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

// FIFO calculation
const applyFIFO = (bills, currentStock) => {
  const totalPurchased = bills.reduce((s, b) => s + b.qty, 0);
  let totalSold = totalPurchased - currentStock;

  return bills.map((bill) => {
    let sold = 0;
    if (totalSold > 0) {
      sold = Math.min(bill.qty, totalSold);
      totalSold -= sold;
    }

    return {
      ...bill,
      soldQty: sold,
      remainingQty: bill.qty - sold,
      total: bill.qty * bill.unitPrice,
    };
  });
};

const Chart = ({ product }) => {
  if (!product) return null;

  // Calculate stats
  const fifoBills = applyFIFO(product.bills, product.physicalQty);
  const totalPurchased = product.bills.reduce((sum, b) => sum + b.qty, 0);
  const totalSold = fifoBills.reduce((sum, b) => sum + b.soldQty, 0);
  const totalPurchaseValue = product.bills.reduce(
    (sum, b) => sum + b.qty * b.unitPrice,
    0,
  );
  const averagePurchasePrice = totalPurchased
    ? totalPurchaseValue / totalPurchased
    : 0;

  const salesValue = totalSold * averagePurchasePrice;
  const purchaseValue = totalPurchased * averagePurchasePrice;
  const profitLoss =
    product.physicalQty * product.unitPrice -
    (totalPurchaseValue - totalSold * averagePurchasePrice);

  const profit = Math.max(0, profitLoss);
  const loss = Math.max(0, -profitLoss);

  // Data for charts
  const inventoryData = {
    series: [
      {
        name: "خرید",
        data: product.bills.map((bill) => bill.qty),
      },
      {
        name: "فروش",
        data: fifoBills.map((bill) => bill.soldQty),
      },
    ],
    options: {
      chart: {
        type: "area",
        height: 350,
      },
      xaxis: {
        categories: product.bills.map((bill) => bill.date),
      },
      colors: ["#1890ff", "#52c41a"],
      fill: {
        type: "gradient",
        gradient: {
          shade: "light",
          type: "vertical",
          opacityFrom: 0.4,
          opacityTo: 0.1,
        },
      },
    },
  };

  const salesPriceData = {
    series: [
      {
        name: "قیمت واحد فروش",
        data: product.bills.map(() => product.unitPrice),
      },
    ],
    options: {
      chart: {
        type: "area",
        height: 350,
      },
      xaxis: {
        categories: product.bills.map((bill) => bill.date),
        title: {
          text: "تاریخ",
        },
      },
      yaxis: {
        title: {
          text: "قیمت (AFN)",
        },
      },
      colors: ["#ff4d4f"],
      fill: {
        type: "gradient",
        gradient: {
          shade: "light",
          type: "vertical",
          opacityFrom: 0.4,
          opacityTo: 0.1,
        },
      },
      stroke: {
        curve: "smooth",
        width: 3,
      },
      markers: {
        size: 5,
      },
      tooltip: {
        y: {
          formatter: (value) => `${value.toLocaleString("fa-AF")} AFN`,
        },
      },
    },
  };

  const purchasePriceData = {
    series: [
      {
        name: "قیمت واحد خرید",
        data: product.bills.map((bill) => bill.unitPrice),
      },
    ],
    options: {
      chart: {
        type: "area",
        height: 350,
      },
      xaxis: {
        categories: product.bills.map((bill) => bill.date),
        title: {
          text: "تاریخ خرید",
        },
      },
      yaxis: {
        title: {
          text: "قیمت (AFN)",
        },
      },
      colors: ["#722ed1"],
      fill: {
        type: "gradient",
        gradient: {
          shade: "light",
          type: "vertical",
          opacityFrom: 0.4,
          opacityTo: 0.1,
        },
      },
      stroke: {
        curve: "smooth",
        width: 3,
      },
      markers: {
        size: 5,
      },
      tooltip: {
        y: {
          formatter: (value) => `${value.toLocaleString("fa-AF")} AFN`,
        },
      },
    },
  };

  const profitPieData = {
    series: [
      {
        name: "خرید",
        data: product.bills.map((bill) => bill.qty),
      },
      {
        name: "فروش",
        data: fifoBills.map((bill) => bill.soldQty),
      },
    ],
    options: {
      chart: {
        type: "bar",
        height: 350,
      },
      xaxis: {
        categories: product.bills.map((bill) => bill.date),
        title: {
          text: "تاریخ",
        },
      },
      yaxis: {
        title: {
          text: "مقدار",
        },
      },
      colors: ["#1890ff", "#52c41a"],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "55%",
          endingShape: "rounded",
        },
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        show: true,
        width: 2,
        colors: ["transparent"],
      },
      tooltip: {
        y: {
          formatter: (value) => `${value.toLocaleString("fa-AF")}`,
        },
      },
    },
  };

  return (
    <div>
      <Row gutter={16} className="mb-6">
        <Col span={8}>
          <AntCard title="نمودار موجودی در طول زمان">
            <ApexChart
              options={inventoryData.options}
              series={inventoryData.series}
              type="area"
              height={350}
            />
          </AntCard>
        </Col>
        <Col span={8}>
          <AntCard title="نمودار قیمت فروش در طول زمان">
            <ApexChart
              options={salesPriceData.options}
              series={salesPriceData.series}
              type="area"
              height={350}
            />
          </AntCard>
        </Col>
        <Col span={8}>
          <AntCard title="نمودار قیمت خرید در طول زمان">
            <ApexChart
              options={purchasePriceData.options}
              series={purchasePriceData.series}
              type="area"
              height={350}
            />
          </AntCard>
        </Col>
      </Row>
    </div>
  );
};

export default Chart;
