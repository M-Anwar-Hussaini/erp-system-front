// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useMemo } from "react";
import { Table, Input, Select, Tag, Button } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import "antd/dist/reset.css";

const { Option } = Select;

// Mock Data
const mockData = [
  { key: "1", item: "A001", name: "Product A", warehouse: "Main", qty: 500, unit: "pcs", unitCost: 10, totalValue: 5000, status: "In Stock" },
  { key: "2", item: "B012", name: "Product B", warehouse: "Branch1", qty: 12, unit: "pcs", unitCost: 25, totalValue: 300, status: "Low Stock" },
  { key: "3", item: "C025", name: "Product C", warehouse: "Main", qty: 0, unit: "pcs", unitCost: 50, totalValue: 0, status: "Out of Stock" },
  { key: "4", item: "D078", name: "Product D", warehouse: "Branch1", qty: 75, unit: "pcs", unitCost: 15, totalValue: 1125, status: "In Stock" },
  { key: "5", item: "E090", name: "Product E", warehouse: "Branch2", qty: 40, unit: "pcs", unitCost: 20, totalValue: 800, status: "Low Stock" },
  { key: "6", item: "F200", name: "Product F", warehouse: "Branch2", qty: 5, unit: "pcs", unitCost: 100, totalValue: 500, status: "Low Stock" },
];

export default function StockOverview({
  searchText, setSearchText,
filterWarehouse, setFilterWarehouse,
filterStatus, setFilterStatus,
filterQtyRange, setFilterQtyRange,
filterValueRange, setFilterValueRange
}) {
 
  // Filtered Data
  const filteredData = useMemo(() => {
    return mockData.filter(d => {
      const matchesSearch = d.name.toLowerCase().includes(searchText.toLowerCase()) || d.item.toLowerCase().includes(searchText.toLowerCase());
      const matchesWarehouse = filterWarehouse ? d.warehouse === filterWarehouse : true;
      const matchesStatus = filterStatus ? d.status === filterStatus : true;
      const matchesQty = (filterQtyRange[0] === null || d.qty >= filterQtyRange[0]) && (filterQtyRange[1] === null || d.qty <= filterQtyRange[1]);
      const matchesValue = (filterValueRange[0] === null || d.totalValue >= filterValueRange[0]) && (filterValueRange[1] === null || d.totalValue <= filterValueRange[1]);
      return matchesSearch && matchesWarehouse && matchesStatus && matchesQty && matchesValue;
    });
  }, [searchText, filterWarehouse, filterStatus, filterQtyRange, filterValueRange]);

  // Table Columns
  const columns = [
    {align:"center", title: "Item", dataIndex: "item", key: "item", sorter: (a,b)=>a.item.localeCompare(b.item), render:text=><span className="font-medium">{text}</span> },
    {align:"center", title: "Name", dataIndex: "name", key: "name", sorter: (a,b)=>a.name.localeCompare(b.name) },
    { 
     align:"center", title: "Warehouse", dataIndex: "warehouse", key: "warehouse",
      render:text=><Tag color="blue">{text}</Tag>
    },
    {align:"center", title: "Quantity", dataIndex: "qty", key: "qty", sorter: (a,b)=>a.qty-b.qty, responsive:["sm"] },
    {align:"center", title: "Unit", dataIndex: "unit", key: "unit", responsive:["md"] },
    {align:"center", title: "Unit Cost", dataIndex: "unitCost", key: "unitCost", sorter:(a,b)=>a.unitCost-b.unitCost, responsive:["md"], render:text=>`$${text.toFixed(2)}` },
    {align:"center", title: "Total Value", dataIndex: "totalValue", key: "totalValue", sorter:(a,b)=>a.totalValue-b.totalValue, render:text=>`$${text.toFixed(2)}` },
    { 
     align:"center", title: "Status", dataIndex: "status", key: "status",
      render:status=>{
        let color="green"; if(status==="Low Stock") color="orange"; if(status==="Out of Stock") color="red";
        return <Tag color={color}>{status}</Tag>;
      }
    }
  ];

  return (
    <div className="my-5">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Stock Overview</h1>

      <Table
        size="small"
        columns={columns}
        dataSource={filteredData}
        pagination={false}
        scroll={{ x: "max-content" }}
       
        bordered
      />
    </div>
  );
}
