// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Spin, Popover } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';

// داده نمونه برای کارمندان
const mockData = {
  totalSalaries: 250000,
  cashSalaries: 150000,
  creditSalaries: 100000,
  paymentsMade: 180000,
  pendingPayments: 70000,
};

export default function EmployeesOverview() {
  const { darkmode } = useAppTranslations();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  const bgContainer = darkmode ? '#1f1f1f' : '#fff';
  const textColor = darkmode ? '#fff' : '#000';

  const columns = [
    { align:'center', title: "شرح", dataIndex: "label", key: "label" },
    { align:'center', title: "مبلغ (AFN)", dataIndex: "value", key: "value", render: val => val.toLocaleString() },
  ];

  const tableData = data ? [
    { key: 1, label: "کل حقوق و مزایا", value: data.totalSalaries },
    { key: 2, label: "حقوق نقدی", value: data.cashSalaries },
    { key: 3, label: "حقوق تعهدی", value: data.creditSalaries },
    { key: 4, label: "پرداخت‌های واقعی", value: data.paymentsMade },
    { key: 5, label: "پرداخت‌های در انتظار", value: data.pendingPayments },
  ] : [];

  const popoverTexts = {
    totalSalaries: "جمع کل حقوق و مزایای پرداختی به کارمندان.",
    cashSalaries: "حقوق و مزایایی که بصورت نقد پرداخت شده است.",
    creditSalaries: "حقوق یا مزایای تعهدی یا معوق.",
    paymentsMade: "میزان پرداخت واقعی به کارمندان تا کنون.",
    pendingPayments: "حقوق و مزایای باقی‌مانده که هنوز پرداخت نشده‌اند.",
  };

  return (
    <div className="w-full" >
      <Card title="خلاصه حقوق و مزایا کارمندان" style={{ backgroundColor: bgContainer, color: textColor }}>
        {loading ? <Spin /> : (
          <Table
            columns={columns.map(col => ({
              ...col,
              render: (text, record) => (
                <Popover
                  content={popoverTexts[record.key === 1 ? 'totalSalaries' :
                                        record.key === 2 ? 'cashSalaries' :
                                        record.key === 3 ? 'creditSalaries' :
                                        record.key === 4 ? 'paymentsMade' :
                                        'pendingPayments']}
                  placement="top"
                >
                  <span style={{ cursor: "pointer" }}>{col.render ? col.render(text) : text}</span>
                </Popover>
              )
            }))}
            dataSource={tableData}
            pagination={false}
            bordered
            size="small"
            rowKey="key"
          />
        )}
      </Card>
    </div>
  );
}