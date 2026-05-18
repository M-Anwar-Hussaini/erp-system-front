// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Spin, Popover } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';

// داده نمونه برای معرف‌ها
const mockData = {
  totalCommission: 120000,
  cashCommission: 80000,
  creditCommission: 40000,
  paymentsToAgents: 90000,
  pendingPayments: 30000,
};

export default function AgentsOverview() {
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
    { key: 1, label: "کل کمیسیون", value: data.totalCommission },
    { key: 2, label: "کمیسیون نقدی", value: data.cashCommission },
    { key: 3, label: "کمیسیون قسطی / تعهدی", value: data.creditCommission },
    { key: 4, label: "پرداخت‌ها به معرف‌ها", value: data.paymentsToAgents },
    { key: 5, label: "پرداخت‌های در انتظار", value: data.pendingPayments },
  ] : [];

  const popoverTexts = {
    totalCommission: "جمع کل کمیسیون پرداخت شده به معرف‌ها در دوره جاری.",
    cashCommission: "میزان کمیسیون‌هایی که بصورت نقد پرداخت شده است.",
    creditCommission: "کمیسیون‌های تعهدی یا قسطی که هنوز کامل پرداخت نشده‌اند.",
    paymentsToAgents: "مبلغی که به معرف‌ها واقعاً پرداخت شده است.",
    pendingPayments: "میزان کمیسیون‌های باقی‌مانده که هنوز پرداخت نشده‌اند.",
  };

  return (
    <div className="w-full" >
      <Card title="خلاصه کمیسیون معرف‌ها" style={{ backgroundColor: bgContainer, color: textColor }}>
        {loading ? <Spin /> : (
          <Table
            columns={columns.map(col => ({
              ...col,
              render: (text, record) => (
                <Popover
                  content={popoverTexts[record.key === 1 ? 'totalCommission' :
                                        record.key === 2 ? 'cashCommission' :
                                        record.key === 3 ? 'creditCommission' :
                                        record.key === 4 ? 'paymentsToAgents' :
                                        'pendingPayments']}
                  placement="top"
                >
                  <span style={{ cursor: "pointer" }}>{col.render ? col.render(text) : text}</span>
                </Popover>
              )
            }))}
            dataSource={tableData}
            bordered
            pagination={false}
            size="small"
            rowKey="key"
          />
        )}
      </Card>
    </div>
  );
}