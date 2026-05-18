// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState } from "react";
import {

  Tabs,
  Badge,
} from "antd";
import PreBuy from "./pages/preBuy";
import { useDispatch, useSelector } from "react-redux";
import { setIsOpenChooseProduct } from "@/store/slices/sellSlice"
import BuyReport from "./pages/BuyReport";
import ReturnBuy from "./pages/ReturnBuy"
import MainBuyPage from "./pages/BuyPage";
import { Settings } from "lucide-react";

export default function BuyPage() {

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

  const [openSupplierBox, setOpenSupplierBox] = useState(false);

  const tabItems = [
    {
      key: "1",
      label: "خرید",
      children: (

        <MainBuyPage openSupplierBox={openSupplierBox} setOpenSupplierBox={setOpenSupplierBox} isOpenChooseProduct={isOpenChooseProduct} setIsOpenChooseProduct={handleSetIsOpenChooseProduct} />
      ),
    },
    {
      key: "2",
      label: "گزارش خرید",
      children: (

        <BuyReport />
      ),
    },
    {
      key: "3",
      label: "واپسی خرید",
      children: (

        <ReturnBuy />
      ),
    },
    {
      key: "4",
      label: <Badge color={"blue"} size="small" count={preSalesCount}><h1 className="px-2">لیست پیش خرید</h1></Badge>,
      children: (

        <PreBuy />
      ),
    },
  ];

  return (
    <div className="px-0">
      <Tabs defaultActiveKey="1" items={tabItems} onChange={() => { handleSetIsOpenChooseProduct(false); setOpenSupplierBox(false) }} />

    </div>
  );
}