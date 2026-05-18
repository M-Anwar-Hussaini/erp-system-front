// @ts-nocheck
"use client";
// @ts-nocheck

import { SearchOutlined } from "@ant-design/icons";
import { Button, Input, Select } from "antd";
import { Option } from "antd/es/mentions";
import React, { useMemo, useState } from "react";
import Chart from "react-apexcharts";



// Mock Data
const mockData = [
  { key: "1", item: "A001", name: "Product A", warehouse: "Main", qty: 500, unit: "pcs", unitCost: 10, totalValue: 5000, status: "In Stock" },
  { key: "2", item: "B012", name: "Product B", warehouse: "Branch1", qty: 12, unit: "pcs", unitCost: 25, totalValue: 300, status: "Low Stock" },
  { key: "3", item: "C025", name: "Product C", warehouse: "Main", qty: 0, unit: "pcs", unitCost: 50, totalValue: 0, status: "Out of Stock" },
  { key: "4", item: "D078", name: "Product D", warehouse: "Branch1", qty: 75, unit: "pcs", unitCost: 15, totalValue: 1125, status: "In Stock" },
  { key: "5", item: "E090", name: "Product E", warehouse: "Branch2", qty: 40, unit: "pcs", unitCost: 20, totalValue: 800, status: "Low Stock" },
  { key: "6", item: "F200", name: "Product F", warehouse: "Branch2", qty: 5, unit: "pcs", unitCost: 100, totalValue: 500, status: "Low Stock" },
];


/* =========================================
   MOCK DATA (Multi-Warehouse Ready)
========================================= */

const inventoryData = [
  { item: "A001", warehouse: "Warehouse A", qty: 500, totalValue: 5000 },
  { item: "C025", warehouse: "Warehouse A", qty: 0, totalValue: 0 },
  { item: "X100", warehouse: "Warehouse A", qty: 35, totalValue: 900 },

  { item: "B012", warehouse: "Warehouse B", qty: 12, totalValue: 300 },
  { item: "D078", warehouse: "Warehouse B", qty: 75, totalValue: 1125 },

  { item: "E090", warehouse: "Warehouse C", qty: 40, totalValue: 900 },
  { item: "F200", warehouse: "Warehouse C", qty: 5, totalValue: 200 },

  { item: "Z300", warehouse: "Warehouse D", qty: 150, totalValue: 3200 },
];

const historyData = [
  { date: "2026-02-10", warehouse: "Warehouse A", totalValue: 6000 },
  { date: "2026-02-11", warehouse: "Warehouse A", totalValue: 6200 },
  { date: "2026-02-12", warehouse: "Warehouse A", totalValue: 6400 },

  { date: "2026-02-10", warehouse: "Warehouse B", totalValue: 3000 },
  { date: "2026-02-11", warehouse: "Warehouse B", totalValue: 3200 },
  { date: "2026-02-12", warehouse: "Warehouse B", totalValue: 3500 },

  { date: "2026-02-10", warehouse: "Warehouse C", totalValue: 2000 },
  { date: "2026-02-11", warehouse: "Warehouse C", totalValue: 2500 },
  { date: "2026-02-12", warehouse: "Warehouse C", totalValue: 2700 },

  { date: "2026-02-10", warehouse: "Warehouse D", totalValue: 4500 },
  { date: "2026-02-11", warehouse: "Warehouse D", totalValue: 4700 },
  { date: "2026-02-12", warehouse: "Warehouse D", totalValue: 5000 },
];

export default function StockOverviewChart({
    searchText, setSearchText,
filterWarehouse, setFilterWarehouse,
filterStatus, setFilterStatus,
filterQtyRange, setFilterQtyRange,
filterValueRange, setFilterValueRange
}) {





  /* =========================================
     1️⃣ Donut – Stock Status (All Warehouses)
  ========================================= */

  const { inStock, lowStock, outOfStock } = useMemo(() => {
    return {
      inStock: inventoryData.filter(d => d.qty > 20).length,
      lowStock: inventoryData.filter(d => d.qty > 0 && d.qty <= 20).length,
      outOfStock: inventoryData.filter(d => d.qty === 0).length,
    };
  }, []);

  const donutOptions = {
    chart: { type: "donut", toolbar: { show: false } },
    labels: ["In Stock", "Low Stock", "Out of Stock"],
    colors: ["#2563eb", "#60a5fa", "#bfdbfe"],
    legend: { position: "bottom" },
    dataLabels: { enabled: false },
  };

  /* =========================================
     2️⃣ Bar – Items per Warehouse
  ========================================= */

  const warehouseCounts = useMemo(() => {
    return inventoryData.reduce((acc, d) => {
      acc[d.warehouse] = (acc[d.warehouse] || 0) + 1;
      return acc;
    }, {});
  }, []);

  const barOptions = {
    chart: { type: "bar", toolbar: { show: false } },
    xaxis: { categories: Object.keys(warehouseCounts) },
    colors: ["#60a5fa"],
    dataLabels: { enabled: true },
    plotOptions: { bar: { borderRadius: 6 } },
  };

  /* =========================================
     3️⃣ Column – Total Value per Warehouse
  ========================================= */

  const warehouseValues = useMemo(() => {
    return inventoryData.reduce((acc, d) => {
      acc[d.warehouse] =
        (acc[d.warehouse] || 0) + Number(d.totalValue || 0);
      return acc;
    }, {});
  }, []);

  const columnOptions = {
    chart: { type: "bar", toolbar: { show: false } },
    xaxis: { categories: Object.keys(warehouseValues) },
    colors: ["#93c5fd"],
    dataLabels: {
      enabled: true,
      formatter: val => `$${val.toLocaleString()}`,
    },
    plotOptions: { bar: { borderRadius: 6 } },
  };

  /* =========================================
     4️⃣ Area – Historical Trend (Dynamic Warehouses)
  ========================================= */

  const { dates, areaSeries } = useMemo(() => {

    const uniqueWarehouses = [
      ...new Set(historyData.map(d => d.warehouse)),
    ];

    const uniqueDates = [
      ...new Set(historyData.map(d => d.date)),
    ];

    const series = uniqueWarehouses.map(warehouse => ({
      name: warehouse,
      data: uniqueDates.map(date => {
        const record = historyData.find(
          d => d.warehouse === warehouse && d.date === date
        );
        return record ? record.totalValue : 0;
      }),
    }));

    return { dates: uniqueDates, areaSeries: series };
  }, []);

  const areaOptions = {
    chart: {
      type: "area",
      toolbar: { show: true },
    },
    colors: ["#1d4ed8", "#3b82f6", "#93c5fd", "#bfdbfe"],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2 },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0.1,
        stops: [0, 100],
      },
    },
    xaxis: { categories: dates },
    legend: { position: "bottom" },
    tooltip: {
      y: {
        formatter: val => `$${val.toLocaleString()}`,
      },
    },
  };

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="pb-10">
    
      
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <Input
                placeholder="Search Item or Name"
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={e=>setSearchText(e.target.value)}
                className="w-full md:w-1/4"
              />
              <Select
                placeholder="Filter Warehouse"
                allowClear
                className="w-full md:w-1/5"
                value={filterWarehouse}
                onChange={val=>setFilterWarehouse(val)}
              >
                {[...new Set(mockData.map(d=>d.warehouse))].map(w=>(
                  <Option key={w} value={w}>{w}</Option>
                ))}
              </Select>
              <Select
                placeholder="Filter Status"
                allowClear
                className=""
                value={filterStatus}
                onChange={val=>setFilterStatus(val)}
              >
                {["In Stock","Low Stock","Out of Stock"].map(s=>(
                  <Option key={s} value={s}>{s}</Option>
                ))}
              </Select>
              <Input
                placeholder="Qty Min"
                type="number"
                value={filterQtyRange[0] ?? ""}
                onChange={e=>setFilterQtyRange([e.target.value ? Number(e.target.value) : null, filterQtyRange[1]])}
                className=""
              />
              <Input
                placeholder="Qty Max"
                type="number"
                value={filterQtyRange[1] ?? ""}
                onChange={e=>setFilterQtyRange([filterQtyRange[0], e.target.value ? Number(e.target.value) : null])}
                className=""
              />
              <Input
                placeholder="Value Min"
                type="number"
                value={filterValueRange[0] ?? ""}
                onChange={e=>setFilterValueRange([e.target.value ? Number(e.target.value) : null, filterValueRange[1]])}
                className=""
              />
              <Input
                placeholder="Value Max"
                type="number"
                value={filterValueRange[1] ?? ""}
                onChange={e=>setFilterValueRange([filterValueRange[0], e.target.value ? Number(e.target.value) : null])}
                style
              />
              <Button type="primary" className="w-full md:w-1/6" onClick={()=>window.location.reload()}>
                Refresh
              </Button>
            </div>
      

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div className=" shadow rounded-lg p-4">
          <h2 className="text-lg font-medium mb-2">
            Stock Status (All Warehouses)
          </h2>
          <Chart
            options={donutOptions}
            series={[inStock, lowStock, outOfStock]}
            type="donut"
            height={300}
          />
        </div>

        <div className=" shadow rounded-lg p-4">
          <h2 className="text-lg font-medium mb-2">
            Items per Warehouse
          </h2>
          <Chart
            options={barOptions}
            series={[
              { name: "Items", data: Object.values(warehouseCounts) },
            ]}
            type="bar"
            height={300}
          />
        </div>

        <div className=" shadow rounded-lg p-4">
          <h2 className="text-lg font-medium mb-2">
            Total Value per Warehouse
          </h2>
          <Chart
            options={columnOptions}
            series={[
              { name: "Value", data: Object.values(warehouseValues) },
            ]}
            type="bar"
            height={300}
          />
        </div>

        <div className=" shadow rounded-lg p-4">
          <h2 className="text-lg font-medium mb-2">
            Historical Value Trend
          </h2>
          <Chart
            options={areaOptions}
            series={areaSeries}
            type="area"
            height={300}
          />
        </div>

      </div>
    </div>
  );
}
