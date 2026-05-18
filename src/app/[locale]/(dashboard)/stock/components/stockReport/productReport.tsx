// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useMemo, useState } from 'react';
import {
  Table,
  Card,
  Typography,
  Tag,
  Divider,
  Row,
  Col,
  Statistic,
  Select
} from 'antd';

const { Title } = Typography;
const { Option } = Select;

const EnterpriseERPInventoryUltimate = () => {

  const baseCurrency = 'USD';

  const exchangeRates = {
    USD: 1,
    EUR: 1.1,
    AFN: 0.014
  };

  // ===== Products =====
  const products = [
    {
      id: 1,
      sku: 'PRD-IPH12',
      name: 'iPhone 12',
      sellingPrice: 1000,
      reorderLevel: 10
    }
  ];

  // ===== Warehouses =====
  const warehouses = ['Main', 'Secondary'];

  // ===== Purchase Records =====
  const purchases = [
    { productId: 1, warehouse: 'Main', qty: 10, unitCost: 780, date: '2025-01-01' },
    { productId: 1, warehouse: 'Secondary', qty: 8, unitCost: 820, date: '2025-02-01' }
  ];

  // ===== Sales Records =====
  const sales = [
    { productId: 1, warehouse: 'Main', qty: 4 },
    { productId: 1, warehouse: 'Secondary', qty: 2 }
  ];

  // ===== Transfers =====
  const transfers = [
    { productId: 1, from: 'Main', to: 'Secondary', qty: 1 }
  ];

  const [currencyView, setCurrencyView] = useState('USD');

  // ===== FIFO Engine =====
  const buildFIFO = (productId, warehouse) => {

    const productPurchases = purchases
      .filter(p => p.productId === productId && p.warehouse === warehouse)
      .sort((a,b) => new Date(a.date) - new Date(b.date));

    let layers = productPurchases.map(p => ({
      remaining: p.qty,
      unitCost: p.unitCost
    }));

    const totalSold = sales
      .filter(s => s.productId === productId && s.warehouse === warehouse)
      .reduce((s, x) => s + x.qty, 0);

    let sold = totalSold;
    let cogs = 0;

    for (let layer of layers) {
      if (sold <= 0) break;
      const consume = Math.min(layer.remaining, sold);
      layer.remaining -= consume;
      sold -= consume;
      cogs += consume * layer.unitCost;
    }

    const remainingQty = layers.reduce((s,l)=>s+l.remaining,0);

    const inventoryValue = layers.reduce(
      (s,l)=> s + l.remaining * l.unitCost, 0
    );

    return { remainingQty, inventoryValue, cogs };
  };

  // ===== Processing =====
  const processedData = useMemo(() => {

    return products.map(product => {

      let totalQty = 0;
      let totalInventoryValueBase = 0;
      let totalCOGS = 0;
      let totalSalesQty = 0;
      let totalPurchaseQty = 0;

      const warehouseDetails = warehouses.map(wh => {

        const purchaseQty = purchases
          .filter(p => p.productId === product.id && p.warehouse === wh)
          .reduce((s,x)=>s+x.qty,0);

        const salesQty = sales
          .filter(s => s.productId === product.id && s.warehouse === wh)
          .reduce((s,x)=>s+x.qty,0);

        const transferIn = transfers
          .filter(t => t.productId === product.id && t.to === wh)
          .reduce((s,x)=>s+x.qty,0);

        const transferOut = transfers
          .filter(t => t.productId === product.id && t.from === wh)
          .reduce((s,x)=>s+x.qty,0);

        const fifo = buildFIFO(product.id, wh);

        const finalQty =
          fifo.remainingQty + transferIn - transferOut;

        totalQty += finalQty;
        totalInventoryValueBase += fifo.inventoryValue;
        totalCOGS += fifo.cogs;
        totalSalesQty += salesQty;
        totalPurchaseQty += purchaseQty;

        return {
          warehouse: wh,
          purchaseQty,
          salesQty,
          transferIn,
          transferOut,
          finalQty,
          inventoryValue: fifo.inventoryValue,
          cogs: fifo.cogs
        };

      });

      const totalRevenue =
        totalSalesQty * product.sellingPrice;

      const grossProfit =
        totalRevenue - totalCOGS;

      const netProfit =
        grossProfit - (grossProfit * 0.1); // assume 10% expenses

      const avgCost =
        totalQty > 0
          ? totalInventoryValueBase / totalQty
          : 0;

      const rate = exchangeRates[currencyView];

      return {
        ...product,
        totalQty,
        totalPurchaseQty,
        totalSalesQty,
        totalInventoryValue:
          totalInventoryValueBase * rate,
        grossProfit,
        netProfit,
        avgCost,
        warehouseDetails
      };

    });

  }, [currencyView]);

  const columns = [
    {align:"center", title: 'SKU', dataIndex: 'sku' },
    {align:"center", title: 'Product', dataIndex: 'name' },
    {align:"center", title: 'Purchase Qty', dataIndex: 'totalPurchaseQty' },
    {align:"center", title: 'Sales Qty', dataIndex: 'totalSalesQty' },
    {align:"center", title: 'Stock', dataIndex: 'totalQty' },
    {
     align:"center", title: 'Avg Cost',
      render: (_,r)=> `${baseCurrency} ${r.avgCost.toFixed(2)}`
    },
    {
     align:"center", title: 'Inventory Value',
      render: (_,r)=> `${currencyView} ${r.totalInventoryValue.toLocaleString()}`
    },
    {
     align:"center", title: 'Gross Profit',
      render: (_,r)=> `${baseCurrency} ${r.grossProfit.toLocaleString()}`
    },
    {
     align:"center", title: 'Net Profit',
      render: (_,r)=> `${baseCurrency} ${r.netProfit.toLocaleString()}`
    },
    {
     align:"center", title: 'Status',
      render: (_,r)=>{
        if(r.totalQty===0) return <Tag color="red">Out</Tag>;
        if(r.totalQty<=r.reorderLevel) return <Tag color="orange">Low</Tag>;
        return <Tag color="green">Healthy</Tag>;
      }
    }
  ];

  const expandedRowRender = (record) => {

    const whColumns = [
      {align:"center", title: 'Warehouse', dataIndex: 'warehouse' },
      {align:"center", title: 'Purchase', dataIndex: 'purchaseQty' },
      {align:"center", title: 'Sales', dataIndex: 'salesQty' },
      {align:"center", title: 'Transfer In', dataIndex: 'transferIn' },
      {align:"center", title: 'Transfer Out', dataIndex: 'transferOut' },
      {align:"center", title: 'Final Qty', dataIndex: 'finalQty' },
      {
       align:"center", title: 'Inventory Value',
        render: (_,r)=> `${baseCurrency} ${r.inventoryValue.toLocaleString()}`
      },
      {
       align:"center", title: 'COGS',
        render: (_,r)=> `${baseCurrency} ${r.cogs.toLocaleString()}`
      }
    ];

    return (
      <Table
        columns={whColumns}
        dataSource={record.warehouseDetails}
        pagination={false}
        rowKey="warehouse"
        size='small'
        bordered
      />
    );
  };

  return (
    <Card style={{ borderRadius: 12 }} title="گزارش موجودی محصولات">
    

      <Divider />


      <Table
        columns={columns}
        dataSource={processedData}
        expandable={{ expandedRowRender }}
        rowKey="id"
        size='small'
        bordered
      />
    </Card>
  );
};

export default EnterpriseERPInventoryUltimate;