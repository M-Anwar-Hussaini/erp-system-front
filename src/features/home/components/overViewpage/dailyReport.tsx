// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Spin, Popover } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';

const mockBranches = [
  {
    key:1,
    date:"12/12/2024",
    dayname:"friday",
    opening_balance:12000,
    sale:1200,
    purchase:1000,
    expances:800,
    paiyed_salary:0,
    customer_recieve:200,
    supplier_recieve:0,
    commission_recieve:0,
    unpaid_sale:1400,
    unpaid_purchase:0,
    profit:900,
    production:800,
    chash_in:1600,
    chash_out:200,
    closing_balance:8000,
  },
  {
    key:2,
    date:"13/12/2024",
    dayname:"saturday",
    opening_balance:8000,
    sale:1500,
    purchase:500,
    expances:300,
    paiyed_salary:200,
    customer_recieve:100,
    supplier_recieve:50,
    commission_recieve:0,
    unpaid_sale:600,
    unpaid_purchase:0,
    profit:700,
    production:500,
    chash_in:1000,
    chash_out:100,
    closing_balance:9000,
  },
];

export default function BranchesOverview() {
  const { darkmode } = useAppTranslations();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setBranches(mockBranches);
      setLoading(false);
    }, 1000);
  }, []);

  const bgContainer = darkmode ? "#1f1f1f" : "#ffffff";
  const textColor = darkmode ? "#ffffff" : "#000000";

  const columns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      align: "center",
      filters: branches.map(b => ({ text: b.date, value: b.date })),
      onFilter: (value, record) => record.date === value,
    },
    {
      title: "Day Name",
      dataIndex: "dayname",
      key: "dayname",
      align: "center",
      filters: [
        { text: "Friday", value: "friday" },
        { text: "Saturday", value: "saturday" },
        { text: "Sunday", value: "sunday" },
      ],
      onFilter: (value, record) => record.dayname === value,
    },
    { title: "Opening Balance", dataIndex: "opening_balance", key: "opening_balance", align:"center", sorter: (a,b)=>a.opening_balance-b.opening_balance },
    { title: "Sale", dataIndex: "sale", key: "sale", align:"center", sorter: (a,b)=>a.sale-b.sale },
    { title: "Purchase", dataIndex: "purchase", key: "purchase", align:"center", sorter: (a,b)=>a.purchase-b.purchase },
    { title: "Expances", dataIndex: "expances", key: "expances", align:"center", sorter: (a,b)=>a.expances-b.expances },
    { title: "Paid Salary", dataIndex: "paiyed_salary", key: "paiyed_salary", align:"center", sorter: (a,b)=>a.paiyed_salary-b.paiyed_salary },
    { title: "Customer Recieve", dataIndex: "customer_recieve", key: "customer_recieve", align:"center", sorter: (a,b)=>a.customer_recieve-b.customer_recieve },
    { title: "Supplier Recieve", dataIndex: "supplier_recieve", key: "supplier_recieve", align:"center", sorter: (a,b)=>a.supplier_recieve-b.supplier_recieve },
    { title: "Commission Recieve", dataIndex: "commission_recieve", key: "commission_recieve", align:"center", sorter: (a,b)=>a.commission_recieve-b.commission_recieve },
    { title: "Unpaid Sale", dataIndex: "unpaid_sale", key: "unpaid_sale", align:"center", sorter: (a,b)=>a.unpaid_sale-b.unpaid_sale },
    { title: "Unpaid Purchase", dataIndex: "unpaid_purchase", key: "unpaid_purchase", align:"center", sorter: (a,b)=>a.unpaid_purchase-b.unpaid_purchase },
    { title: "Profit", dataIndex: "profit", key: "profit", align:"center", sorter: (a,b)=>a.profit-b.profit },
    { title: "Production", dataIndex: "production", key: "production", align:"center", sorter: (a,b)=>a.production-b.production },
    { title: "Cash In", dataIndex: "chash_in", key: "chash_in", align:"center", sorter: (a,b)=>a.chash_in-b.chash_in },
    { title: "Cash Out", dataIndex: "chash_out", key: "chash_out", align:"center", sorter: (a,b)=>a.chash_out-b.chash_out },
    { title: "Closing Balance", dataIndex: "closing_balance", key: "closing_balance", align:"center", sorter: (a,b)=>a.closing_balance-b.closing_balance },
  ];

  return (
    <div style={{ marginTop: 16 ,padding:10}}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Popover
            title="گزارش روزانه"
            content="این گزارش روزانه است شما میتوانید گزارش جامع از هر روز بگیرید"
            placement="top"
          >
            <Card
              size="small"
              title="گزارش روزانه"
              style={{
                backgroundColor: bgContainer,
                color: textColor,
                borderRadius: 8,
                padding: 16
              }}
            >
              {loading ? (
                <Spin />
              ) : (
                <Table
                  columns={columns}
                  dataSource={branches}
                  pagination={{ pageSize: 5 }}
                  size="small"
                  rowKey="key"
                  bordered
                  scroll={{ x: 1800 }}
                />
              )}
            </Card>
          </Popover>
        </Col>
      </Row>
    </div>
  );
}