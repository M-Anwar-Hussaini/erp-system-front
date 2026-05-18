// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState } from "react";

import StockOverviewCards from "../components/stockOverview/stockOverviewCards";
import StockOverviewChart from "../components/stockOverview/StockOverviewChart";
import StockOverviewTable from "../components/stockOverview/stockOverviewTable";

export default function StockOverview() {
  const [searchText, setSearchText] = useState("");
  const [filterWarehouse, setFilterWarehouse] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterQtyRange, setFilterQtyRange] = useState([null, null]);
  const [filterValueRange, setFilterValueRange] = useState([null, null]);

  return (
    <div className="p-6 space-y-6">
      <StockOverviewCards
        searchText={searchText}
        filterWarehouse={filterWarehouse}
        filterStatus={filterStatus}
        filterQtyRange={filterQtyRange}
        filterValueRange={filterValueRange}
        setSearchText={setSearchText}
        setFilterWarehouse={setFilterWarehouse}
        setFilterStatus={setFilterStatus}
        setFilterQtyRange={setFilterQtyRange}
        setFilterValueRange={setFilterValueRange}
      />

      <StockOverviewChart
        searchText={searchText}
        filterWarehouse={filterWarehouse}
        filterStatus={filterStatus}
        filterQtyRange={filterQtyRange}
        filterValueRange={filterValueRange}
        setSearchText={setSearchText}
        setFilterWarehouse={setFilterWarehouse}
        setFilterStatus={setFilterStatus}
        setFilterQtyRange={setFilterQtyRange}
        setFilterValueRange={setFilterValueRange}
      />

      <StockOverviewTable
        searchText={searchText}
        filterWarehouse={filterWarehouse}
        filterStatus={filterStatus}
        filterQtyRange={filterQtyRange}
        filterValueRange={filterValueRange}
        setSearchText={setSearchText}
        setFilterWarehouse={setFilterWarehouse}
        setFilterStatus={setFilterStatus}
        setFilterQtyRange={setFilterQtyRange}
        setFilterValueRange={setFilterValueRange}
      />
    </div>
  );
}
