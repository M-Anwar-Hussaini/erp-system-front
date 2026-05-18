// @ts-nocheck
"use client";
// @ts-nocheck

import React from "react";
import { Tabs } from "antd";
import AddNewExpense from "./components/addNewExpenses";
import Report from "./components/report/report";

export default function BuyPage() {
  return (
    <div className="p-3">
      <Tabs
        type="card"
        defaultActiveKey="add"
        items={[
          { key: "add", label: "ثبت هزینه جدید", children: <AddNewExpense /> },
          { key: "report", label: "گزارش", children: <Report /> },
        ]}
      />
    </div>
  );
}
