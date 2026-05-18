// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState } from "react";
import {
  
  Tabs,
  Badge,
} from "antd";
import SellPage from "./pages/sellPage";
import { useDispatch, useSelector } from "react-redux";
import { setIsOpenChooseProduct } from "@/store/slices/sellSlice"
import SalesReportPage from "./pages/saleReport";
import ReturnSales from "./pages/returnSales"
import Presalepage from "./pages/PreSalepage"

export default function Dashboard() {
  
  const p = useSelector((state) => state.presale.preSaleID);
 const preSalesCount = p.length;

  //  const [isOpenChooseProduct, setIsOpenChooseProduct] = useState( false);


const isOpenChooseProduct = useSelector(
  (state) => state.sell.isOpenChooseProduct
);

const dispatch = useDispatch();

const handleSetIsOpenChooseProduct = (value) => {
  dispatch(setIsOpenChooseProduct(value));
};

const [openCustomerBox, setOpenCustomerBox] = useState(false);
 
  const tabItems = [
    {
      key: "1",
      label: "فروش",
      children: (
      <SellPage openCustomerBox={openCustomerBox} setOpenCustomerBox={setOpenCustomerBox}   isOpenChooseProduct={isOpenChooseProduct} setIsOpenChooseProduct={handleSetIsOpenChooseProduct}/>
      ),
    },
    {
      key: "2",
      label: "گزارش فروشات",
      children: (
      <SalesReportPage />
      ),
    },
    {
      key: "3",
      label: "واپسی فروش",
      children: (
      <ReturnSales />
      ),
    },
    {
      key: "4",
      label: <Badge  color={"blue"} size="small" count={preSalesCount}><h1 className="px-2">لیست پیش فروش</h1></Badge>,
      children: (
       
<Presalepage/>
      ),
    },
  ];

  return (
    <div className="px-0">
        <Tabs defaultActiveKey="1" items={tabItems}  onChange={()=>{handleSetIsOpenChooseProduct(false); setOpenCustomerBox(false) }}/>
    
    </div>
  );
}