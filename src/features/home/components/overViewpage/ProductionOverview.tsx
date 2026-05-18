// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Card, Table, Row, Col, Spin, Popover, Tag } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';
import dayjs from "dayjs";

const mockProductionTasks = [
  { key: 1, task: "تولید محصول A", type: "Assembly", dueDate: "2026-03-01" },
  { key: 2, task: "بازرسی کیفیت محصول B", type: "Quality Check", dueDate: "2026-03-02" },
  { key: 3, task: "بسته‌بندی محصول C", type: "Packaging", dueDate: "2026-02-28" },
  { key: 4, task: "تولید نیمه‌تمام D", type: "Assembly", dueDate: "2026-03-01" },
  { key: 5, task: "تست عملکرد محصول E", type: "Quality Check", dueDate: "2026-03-05" },
  { key: 6, task: "تولید محصول F", type: "Assembly", dueDate: "2026-03-03" },
  { key: 7, task: "بسته‌بندی محصول G", type: "Packaging", dueDate: "2026-02-27" },
  { key: 8, task: "بازرسی کیفیت محصول H", type: "Quality Check", dueDate: "2026-03-04" },
  { key: 9, task: "تولید محصول I", type: "Assembly", dueDate: "2026-03-02" },
  { key: 10, task: "بسته‌بندی محصول J", type: "Packaging", dueDate: "2026-03-01" },
];

// طیف آبی ملایم تا تیره
const blueScale = {
  "Assembly": {
    lightBg: "#e6f4ff",
    lightText: "#1677ff",
    darkBg: "#102a43",
    darkText: "#69b1ff",
  },
  "Quality Check": {
    lightBg: "#edf5ff",
    lightText: "#1d4ed8",
    darkBg: "#0f3057",
    darkText: "#93c5fd",
  },
  "Packaging": {
    lightBg: "#f0f9ff",
    lightText: "#0369a1",
    darkBg: "#0a1f33",
    darkText: "#7dd3fc",
  },
};

export default function ProductionOverview() {
  const { darkmode } = useAppTranslations();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setTasks(mockProductionTasks.slice(0, 10));
      setLoading(false);
    }, 1000);
  }, []);

  const bgContainer = darkmode ? "#1f1f1f" : "#ffffff";
  const textColor = darkmode ? "#ffffff" : "#000000";

  const columns = [
    {
      align: 'center',
      title: "وظیفه تولید",
      dataIndex: "task",
      key: "task",
    },
    {
      align: 'center',
      title: "نوع",
      dataIndex: "type",
      key: "type",
      render: (type) => {
        const tone = blueScale[type] || blueScale["Assembly"];

        const style = {
          backgroundColor: darkmode ? tone.darkBg : tone.lightBg,
          color: darkmode ? tone.darkText : tone.lightText,
          border: "none",
          borderRadius: 6,
          fontWeight: 500,
          paddingInline: 10,
        };

        return (
          <Tag style={style} variant={false}>
            {type}
          </Tag>
        );
      },
    },
    {
      align: 'center',
      title: "تاریخ موعد",
      dataIndex: "dueDate",
      key: "dueDate",
      render: (val) => dayjs(val).format("YYYY-MM-DD"),
    },
  ];

  return (
    <div style={{ marginTop: 16 }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Popover
            content="۱۰ وظیفه تولید اخیر با نمایش نوع در طیف آبی برای تشخیص سریع."
            placement="top"
          >
            <Card
            size="small"
              title="وظایف تولید"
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
                  dataSource={tasks}
                  pagination={false}
                  size="small"
                  rowKey="key"
                  bordered
                />
              )}
            </Card>
          </Popover>
        </Col>
      </Row>
    </div>
  );
}