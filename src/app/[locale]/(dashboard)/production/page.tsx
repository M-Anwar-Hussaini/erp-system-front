// @ts-nocheck
/** 
 * @description this file created for manage production page that use three compnent
 * 
 * 
 * 
 * 
 */






"use client";
//NOTE - it is for test
import React, { useState, useEffect } from "react";
import { useAppTranslations } from '@/hooks/use-app-translations';

import ProductionDetailTable from "./components/costTable";
import InitiaProduct from "./components/initialProductTable";
import ProductionProgress from "./components/productionProgress";


import {  Tabs } from 'antd';
const onChange = key => {
  console.log(key);
};

export default function Dashboard() {
  const {t}=useAppTranslations()
  const items = [
    { key: '1', label: t.Production_management, children:   <ProductionProgress /> },
    { key: '2', label: t.initialProductTable, children: <InitiaProduct /> },
    { key: '3', label: t.productionReport, children:   <ProductionDetailTable />},
  ];

  

  return (
    <>
     
      <Tabs
        defaultActiveKey="1"
        items={items}
        onChange={onChange}
      />
    </>
  );
}
