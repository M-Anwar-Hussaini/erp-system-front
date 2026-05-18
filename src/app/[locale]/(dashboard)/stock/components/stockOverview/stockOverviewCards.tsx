// @ts-nocheck
"use client";
// @ts-nocheck

import React from "react";
import { Card, Statistic, Tooltip, Row, Col } from "antd";
import { DollarOutlined, CheckCircleOutlined, WarningOutlined, CloseCircleOutlined } from "@ant-design/icons";
import Chart from "react-apexcharts";

const mockData = [
  { item: "A001", warehouse: "Main", qty: 500, totalValue: 5000 },
  { item: "B012", warehouse: "Branch1", qty: 12, totalValue: 300 },
  { item: "C025", warehouse: "Main", qty: 0, totalValue: 0 },
  { item: "D078", warehouse: "Branch1", qty: 75, totalValue: 1125 },
];

export default function StockOverview(

) {
  const totalItems = mockData.length;
  const inStock = mockData.filter(d => d.qty > 20).length;
  const lowStock = mockData.filter(d => d.qty > 0 && d.qty <= 20).length;
  const outOfStock = mockData.filter(d => d.qty === 0).length;
  const totalValue = mockData.reduce((sum, d) => sum + d.totalValue, 0);

  const cards = [
    { title: "Total Items", value: totalItems, icon: <CheckCircleOutlined />, color: "#1890ff" },
    { title: "Expiring Soon", value: inStock, icon: <CheckCircleOutlined />, color: "#1890ff" },
    { title: "Low Stock", value: lowStock, icon: <WarningOutlined />, color: "#40a9ff80" },
    { title: "Out of Stock", value: outOfStock, icon: <CloseCircleOutlined />, color: "#40a9ff40" },
    { title: "Total Value", value: totalValue, icon: <DollarOutlined />, color: "#1890ff" },
  ];

  return (
    <div className="py-10">
      <div className="flex justify-between gap-3">
        {cards.map((card, i) => (
          <div key={i}  style={{ flex: 1, backgroundColor: card.color, borderRadius: "8px" }}>
            <Tooltip title={`${card.value} ${card.title}`}>
              <Card
                size="small"
                className="shadow-sm hover:shadow-md transition-all"
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100px" }}
                onClick={() => console.log(`${card.title} clicked`)}
              >
                <Statistic title={card.title} value={card.value} prefix={card.icon} />
            
              </Card>
            </Tooltip>
          </div>
        ))}
      </div>
    </div>
  );
}
