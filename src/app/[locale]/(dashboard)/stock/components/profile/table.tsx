// @ts-nocheck
"use client";
// @ts-nocheck
import React from "react";
import { Tabs, Table as AntTable, Popover, Button } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

const { TabPane } = Tabs;

// Columns for purchases table
const purchaseColumns = [
  {
    title: (
      <>
        شماره فاکتور
        <Popover content="شماره فاکتور خرید">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "billNo",
    key: "billNo",
  },
  {
    title: (
      <>
        تامین کننده
        <Popover content="نام تامین کننده محصول">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "supplier",
    key: "supplier",
  },
  {
    title: (
      <>
        تعداد
        <Popover content="تعداد خریداری شده">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "qty",
    key: "qty",
  },
  {
    title: (
      <>
        قیمت واحد
        <Popover content="قیمت هر واحد در زمان خرید">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "unitPrice",
    key: "unitPrice",
    render: (value) => `${value.toLocaleString()} تومان`,
  },
  {
    title: (
      <>
        مجموع هزینه
        <Popover content="مجموع هزینه خرید (تعداد × قیمت واحد)">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    key: "total",
    render: (text, record) =>
      `${(record.qty * record.unitPrice).toLocaleString()} تومان`,
  },
  {
    title: (
      <>
        تاریخ
        <Popover content="تاریخ خرید">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "date",
    key: "date",
  },
];

// Columns for sales table (assuming similar structure, adjust as needed)
const saleColumns = [
  {
    title: (
      <>
        شماره فاکتور
        <Popover content="شماره فاکتور فروش">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "billNo",
    key: "billNo",
  },
  {
    title: (
      <>
        مشتری
        <Popover content="نام مشتری">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "customer",
    key: "customer",
  },
  {
    title: (
      <>
        تعداد
        <Popover content="تعداد فروخته شده">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "qty",
    key: "qty",
  },
  {
    title: (
      <>
        قیمت واحد
        <Popover content="قیمت هر واحد در زمان فروش">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "unitPrice",
    key: "unitPrice",
    render: (value) => `${value.toLocaleString()} تومان`,
  },
  {
    title: (
      <>
        مجموع درآمد
        <Popover content="مجموع درآمد فروش (تعداد × قیمت واحد)">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    key: "total",
    render: (text, record) =>
      `${(record.qty * record.unitPrice).toLocaleString()} تومان`,
  },
  {
    title: (
      <>
        تاریخ
        <Popover content="تاریخ فروش">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "date",
    key: "date",
  },
];

// Columns for transactions (combined purchases and sales)
const transactionColumns = [
  {
    title: (
      <>
        نوع
        <Popover content="نوع تراکنش: خرید یا فروش">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "type",
    key: "type",
  },
  {
    title: (
      <>
        شماره فاکتور
        <Popover content="شماره فاکتور">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "billNo",
    key: "billNo",
  },
  {
    title: (
      <>
        طرف مقابل
        <Popover content="تامین کننده یا مشتری">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "party",
    key: "party",
  },
  {
    title: (
      <>
        تعداد
        <Popover content="تعداد">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "qty",
    key: "qty",
  },
  {
    title: (
      <>
        قیمت واحد
        <Popover content="قیمت هر واحد">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "unitPrice",
    key: "unitPrice",
    render: (value) => `${value.toLocaleString()} تومان`,
  },
  {
    title: (
      <>
        مجموع
        <Popover content="مجموع مبلغ تراکنش">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    key: "total",
    render: (text, record) =>
      `${(record.qty * record.unitPrice).toLocaleString()} تومان`,
  },
  {
    title: (
      <>
        تاریخ
        <Popover content="تاریخ تراکنش">
          <InfoCircleOutlined style={{ marginLeft: 8 }} />
        </Popover>
      </>
    ),
    dataIndex: "date",
    key: "date",
  },
];

const Table = ({ purchases = [], sales = [] }) => {
  // Combine purchases and sales for transactions tab
  // This combines the data to show all transactions in one tab for better overview
  // In ACCA accounting, tracking all transactions helps in understanding the flow of goods and financial impact
  const transactions = [
    ...purchases.map((p) => ({ ...p, type: "خرید", party: p.supplier })),
    ...sales.map((s) => ({ ...s, type: "فروش", party: s.customer })),
  ];

  // Calculate totals for accounting purposes
  // Total cost of purchases: sum of qty * unitPrice for all purchases
  // This represents the cost incurred to acquire inventory
  const totalPurchaseCost = purchases.reduce(
    (sum, p) => sum + p.qty * p.unitPrice,
    0,
  );
  // Total revenue from sales: sum of qty * unitPrice for all sales
  // This is the income generated from selling inventory
  const totalSalesRevenue = sales.reduce(
    (sum, s) => sum + s.qty * s.unitPrice,
    0,
  );
  // Gross profit: total sales revenue minus total purchase cost
  // In ACCA, gross profit is key for profitability analysis, showing how much is left after covering cost of goods sold
  const grossProfit = totalSalesRevenue - totalPurchaseCost;

  return (
    <div className="table-container p-4">
    
      <Tabs defaultActiveKey="1" centered type="card">
        <TabPane tab="تمام معاملات" key="1">
          <AntTable
            dataSource={transactions}
            columns={transactionColumns}
            rowKey="billNo"
            size="small"
            bordered
            pagination={{ pageSize: 10 }}
          />
        </TabPane>
        <TabPane tab="خرید ها" key="2">
          <AntTable
            dataSource={purchases}
            columns={purchaseColumns}
            rowKey="billNo"
              size="small"
            bordered
            pagination={{ pageSize: 10 }}
          />
        </TabPane>
        <TabPane tab="فروش" key="3">
          <AntTable
            dataSource={sales}
            columns={saleColumns}
            rowKey="billNo"
              size="small"
            bordered
            pagination={{ pageSize: 10 }}
          />
        </TabPane>
      </Tabs>
    </div>
  );
};

export default Table;
