// @ts-nocheck
"use client";
// @ts-nocheck

import {
  Table,
  Tag,
  Button,
  Space,
  Input,
  Select,
  Card,
  Modal,
  Row,
  Col,
  Statistic,
  Divider,
  Typography,
  Popover,
} from "antd";
import { useState, useRef } from "react";
import FinancialPeriod from "./[id]/page";
import { useRouter } from "next/navigation"
import ClosePeriodComponent from "./closePeriod";
const { Title } = Typography;

const initialData = [
  {
    id: 1,
    name: "Financial Period - January",
    month: "January",
    openingBalance: 10000,
    closingBalance: 15000,
    totalRevenue: 7000,
    totalExpense: 2000,
    profit: 5000,
    status: "open",
  },
  {
    id: 2,
    name: "Financial Period - February",
    month: "February",
    openingBalance: 15000,
    closingBalance: 18000,
    totalRevenue: 8000,
    totalExpense: 5000,
    profit: 3000,
    status: "closed",
  },
  {
    id: 3,
    name: "Financial Period - March",
    month: "March",
    openingBalance: 18000,
    closingBalance: 20000,
    totalRevenue: 6000,
    totalExpense: 4000,
    profit: 2000,
    status: "pending",
  },
];

export default function FinanceCoursesTable() {
    const router = useRouter()
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [selected, setSelected] = useState(null);
const [closePeriodOpen, setClosePeriodOpen] = useState(false);
const [selectedPeriod, setSelectedPeriod] = useState(null);
  const reportRef = useRef();

  const filtered = data.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase()),
  );






const openClosePeriod = (record) => {
  setSelectedPeriod(record);
  setClosePeriodOpen(true);
};






  /* PRINT REPORT */

  const printReport = () => {
    const content = reportRef.current.innerHTML;

    const win = window.open("", "", "width=900,height=700");

    win.document.write(`
<html>
<head>
<title>Financial Report</title>

<style>
body{
font-family:Arial;
padding:40px;
}

h2{
color:#1677ff;
}

table{
width:100%;
border-collapse:collapse;
margin-top:20px;
}

table th, table td{
border:1px solid #ddd;
padding:10px;
}

table th{
background:#f0f5ff;
}
</style>

</head>

<body>
${content}
</body>
</html>
`);

    win.document.close();
    win.print();
  };

  /* MAIN TABLE */

  const columns = [
    { title: "Financial Period", dataIndex: "name" },
    { title: "Month", dataIndex: "month" },
    { title: "Opening Balance", dataIndex: "openingBalance" },
    { title: "Closing Balance", dataIndex: "closingBalance" },
    { title: "Revenue", dataIndex: "totalRevenue" },
    { title: "Expense", dataIndex: "totalExpense" },
    { title: "Profit", dataIndex: "profit" },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => {
        if (status === "open") return <Tag color="green">Open</Tag>;
        if (status === "closed") return <Tag color="red">Closed</Tag>;
        return <Tag color="orange">Pending</Tag>;
      },
    },
   {
  title: "Actions",
      render: (record) => (
        <Space>
    <Button type="primary" onClick={() => openClosePeriod(record)}>
  Close Period
</Button>

          {/* هدایت به صفحه جزئیات با id */}
          <Button
            onClick={() => router.push(`/home/components/financialyear/[id]?id=${record.id}`)}
          >
            Report
          </Button>
        </Space>
  ),
}
  ];

  return (
    <>
      <Card title="Financial Periods">
        <Space style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="Search period"
            style={{ width: 220 }}
            onChange={(e) => setSearch(e.target.value)}
          />

          <Select
            placeholder="Filter Status"
            style={{ width: 180 }}
            allowClear
            onChange={(value) => {
              if (!value) setData(initialData);
              else setData(initialData.filter((i) => i.status === value));
            }}
            options={[
              { label: "Open", value: "open" },
              { label: "Closed", value: "closed" },
              { label: "Pending", value: "pending" },
            ]}
          />

    
        </Space>

        <Table
          bordered
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          pagination={{ pageSize: 6 }}
          size="small"
        />
      </Card>
      <Modal
  title="Close Financial Period"
  open={closePeriodOpen}
  onCancel={() => setClosePeriodOpen(false)}
  footer={null}
  width={700}
>

<ClosePeriodComponent
  period={selectedPeriod}
  onClose={(result)=>{

    if(result?.closed){

      setData(prev =>
        prev.map(p =>
          p.id === selectedPeriod.id
            ? { ...p, status:"closed" }
            : p
        )
      );

    }

    setClosePeriodOpen(false);

  }}
/>
</Modal>
    </>
  );
}
