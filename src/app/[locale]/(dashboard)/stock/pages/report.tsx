// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState } from "react";
import {  Tabs,Badge,
} from "antd";
import DeActive from "../components/stockReport/deActiveProduct"
import ExpireReport from "../components/stockReport/expireReport"
import Filtter from "../components/stockReport/fillter";
import InventoryTrendReport from "../components/stockReport/inventoryTrendReport";
import InventoryValueTrend from "../components/stockReport/inventryValueReport";
import ProductReport from "../components/stockReport/productReport";
import LowProdcutReport from "../components/stockReport/lowProductReport";
import LowSellingProductReport from "../components/stockReport/lowSellingProductReport";

import TopProduct from "../components/stockReport/topProductReport";
export default function StockReport() {
  return (
    <div>

<div>
   
      <div>
        <Filtter/>
        <DeActive/>
        <ExpireReport/>
      </div>
      <div className="flex gap-3 w-full justify-between my-4">
<InventoryTrendReport />
<InventoryValueTrend />
      </div>

<div>
<ProductReport/>


</div>
<div className="flex gap-3 w-full justify-between my-4">

<LowProdcutReport />
<TopProduct />
</div>
<LowSellingProductReport />

</div>
    </div>
  );
}