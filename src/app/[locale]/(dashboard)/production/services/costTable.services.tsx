// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useMemo } from "react";
import dayjs from "dayjs";
import { Typography } from "antd";

const { Text } = Typography;


/* Mock Data */
const productionDetails = Array.from({ length: 120 }).map((_, i) => ({
  product: `Product ${String.fromCharCode(65 + (i % 26))}`,
  date: `2025-10-${String((i % 28) + 1).padStart(2, "0")}`,
  productionTime: Math.floor(Math.random() * 10) + 1,
  rawMaterialUsed: Math.floor(Math.random() * 20) + 5,
  energyCost: Math.floor(Math.random() * 50) + 20,
  materialCost: Math.floor(Math.random() * 100) + 40,
  laborCost: Math.floor(Math.random() * 80) + 30,
}));

const calculateTotalCost = (item) =>
  item.materialCost + item.laborCost + item.energyCost;

export default function ProductionDetailTableServices({
    selectedProduct,
dateRange,
searchText,
currentPage,
pageSize,
t,
}) {


  /* Product suggestions */
  const productOptions = useMemo(() => {
    const uniqueProducts = [...new Set(productionDetails.map(p => p.product))];
    return uniqueProducts
      .filter(p => p.toLowerCase().includes(searchText.toLowerCase()))
      .slice(0, 10);
  }, [searchText]);

  /* Filtered Data */
  const filteredData = useMemo(() => {
    return productionDetails.filter((item) => {
      const matchProduct = selectedProduct
        ? item.product === selectedProduct
        : true;

      const matchDate =
        dateRange && dateRange.length === 2
          ? dayjs(item.date).isAfter(dateRange[0].startOf("day")) &&
            dayjs(item.date).isBefore(dateRange[1].endOf("day"))
          : true;

      return matchProduct && matchDate;
    });
  }, [selectedProduct, dateRange]);

  /* Paginated Data */
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  /* Calculate Footer Totals (current page only) */
  const totals = useMemo(() => {
    return paginatedData.reduce(
      (acc, item) => {
        acc.productionTime += item.productionTime;
        acc.rawMaterialUsed += item.rawMaterialUsed;
        acc.materialCost += item.materialCost;
        acc.laborCost += item.laborCost;
        acc.totalCost += calculateTotalCost(item);
        return acc;
      },
      { productionTime: 0, rawMaterialUsed: 0, materialCost: 0, laborCost: 0, totalCost: 0 }
    );
  }, [paginatedData]);

  /* Table Columns */
  const columns = [
    { title: t.product, dataIndex: "product", align: "center" },
    { title: t.date, dataIndex: "date", align: "center", sorter: (a,b)=> dayjs(a.date).unix()-dayjs(b.date).unix() },
    { title: t.productionTime, dataIndex: "productionTime", align: "center" },
    { title: t.rawMaterial, dataIndex: "rawMaterialUsed", align: "center" },
    { title: t.materialCost, dataIndex: "materialCost", align: "center" },
    { title: t.Produced_Qua, dataIndex: "laborCost", align: "center" },
    { 
      title: t.totalCost, 
      align: "center",
      render: (_, record) => <Text strong className="text-blue-600">${calculateTotalCost(record)}</Text>
    },
  ];

  return {
    productOptions,
    filteredData,
    paginatedData,
    totals,
    columns,
    calculateTotalCost,

  }
}
