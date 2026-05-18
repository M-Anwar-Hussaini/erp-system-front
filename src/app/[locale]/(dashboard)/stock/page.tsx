// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState } from "react";
import {

  Tabs,
  Badge,
} from "antd";
import { useDispatch, useSelector } from "react-redux";
import StockBalance from "./pages/stockBalance";
// import Adjustment from "./pages/adjustment";
import Adjustment from "./pages/physicalCount";
import StockReport from "./pages/report";
import StockOverview from "./pages/stockOverview";
import Transfer from "./pages/transfer";
import Westage from "./pages/westage";
import StockLedger from "./pages/stockLedger";
import StockSetting from "./pages/stockSetting";









export default function StockPage() {

  const tabItems = [
    {
      key: "1",
      label: "Overview",
      children: (

        <StockOverview />
      ),
    },
    {
      key: "2",
      label: "stock report",
      children: (

        <StockReport />
      ),
    },
    {
      key: "3",
      label: "Adjustment",
      children: (

        <Adjustment />
      ),
    },
    {
      key: "4",
      label: "Stock Balance",
      children: (

        <StockBalance />
      ),
    },
    {
      key: "5",
      label: "Transfer",
      children: (

        <Transfer />
      ),
    },
    {
      key: "6",
      label: "Westage",
      children: (

        <Westage />
      ),
    },
    // {
    //   key: "7",
    //   label: "Adjustment",
    //   children: (

    //     <Adjustment />
    //   ),
    // },
    {
      key: "8",
      label: "Stock Ledger",
      children: (

        <StockLedger />
      ),},
    {
      key: "9",
      label: "Stock Setting",
      children: (

        <StockSetting />
      ),
    },
  ];

  return (
    <div className="px-0">
      <Tabs defaultActiveKey="1" items={tabItems}/>

    </div>
  );
}