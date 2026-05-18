// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState } from "react";
import {
  Button,
  Form,
  Input,
  Select,
  Switch,
  Table,
  Space,
  Dropdown,
  Popconfirm,
  Tag
} from "antd";

import { FaUser, FaUserEdit } from "react-icons/fa";
import { MdAddToPhotos } from "react-icons/md";
import { MoreOutlined, PrinterOutlined, UserAddOutlined } from "@ant-design/icons";
import Link from "next/link";
import AddTransaction from "@/components/AddTransactionModal/AddTransaction";
import CustomerDetailsCards from "@/app/[locale]/(dashboard)/customers/components/CustomerDetailsCards";
import AddPartnerModal from "@/components/AddPartnerModal";

const { Option } = Select;

const provinces = [
  { label: "کابل", value: "Kabul" },
  { label: "هرات", value: "Herat" },
  { label: "بلخ", value: "Balkh" },
];

const commissionAgents = [
  { label: "Agent A", value: "Agent A" },
  { label: "Agent B", value: "Agent B" },
  { label: "Agent C", value: "Agent C" },
];

const GUEST_CUSTOMER = {
  key: 'guest',
  name: 'Guest Customer',
  group: 'Default',
  totalPayable: 0,
  totalReceivable: 0,
  province: '-',
  commission: '-',
  commissionAgent: '-',
  active: true,
};

// ---------------- EXPORT FUNCTIONS ----------------
const exportExcel = (data) => {
  const header = ["Name","Group","Province","Commission","Commission Agent","Payable","Receivable","Balance","State"];
  const rows = data.map(d => [
    d.name, d.group, d.province, d.commission, d.commissionAgent,
    d.totalPayable, d.totalReceivable, d.totalReceivable - d.totalPayable, d.active ? "Active" : "Inactive"
  ]);
  const csvContent = [header, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "customers.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const exportPDF = (data) => {
  const htmlContent = `
    <html>
      <head>
        <title>Customers Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
          h2 { text-align:center; margin-bottom:20px; }
          table { width:100%; border-collapse: collapse; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align:center; }
          th { background-color: #f0f2f5; font-weight: bold; }
          tr.guest { background-color: #e6f7ff; }
          tr.active { background-color: #f6ffed; }
          tr.inactive { background-color: #fff1f0; }
          tfoot td { font-weight:bold; background-color:#fafafa; }
        </style>
      </head>
      <body>
        <h2>Customers Report</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Group</th><th>Province</th><th>Commission</th><th>Commission Agent</th>
              <th>Payable</th><th>Receivable</th><th>Balance</th><th>State</th>
            </tr>
          </thead>
          <tbody>
            ${data.map(d => {
              const balance = d.totalReceivable - d.totalPayable;
              const stateClass = d.key === 'guest' ? 'guest' : d.active ? 'active' : 'inactive';
              return `
                <tr class="${stateClass}">
                  <td>${d.name}</td>
                  <td>${d.group}</td>
                  <td>${d.province}</td>
                  <td>${d.commission}</td>
                  <td>${d.commissionAgent}</td>
                  <td>${d.totalPayable}</td>
                  <td>${d.totalReceivable}</td>
                  <td style="color:${balance>0?'green':balance<0?'red':'gray'}">${balance}</td>
                  <td>${d.active ? "Active" : "Inactive"}</td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </body>
    </html>
  `;
  const newWindow = window.open("", "_blank");
  newWindow.document.write(htmlContent);
  newWindow.document.close();
  newWindow.focus();
  newWindow.print();
};

// ---------------- MAIN COMPONENT ----------------
const App = () => {
  const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);

  const [data, setData] = useState([
    {
      key: 1,
      name: "John Brown",
      group: "Retail",
      totalPayable: 1200,
      totalReceivable: 3500,
      province: "Kabul",
      commission: "commission 1",
      commissionAgent: "Agent A",
      active: true
    },
    {
      key: 2,
      name: "Jim Green",
      group: "Wholesale",
      totalPayable: 3400,
      totalReceivable: 800,
      province: "Herat",
      commission: "commission 2",
      commissionAgent: "Agent B",
      active: true
    }
  ]);

  const setCustomerActive = (customerKey, active) => {
    setData(prev =>
      prev.map(customer =>
        customer.key === customerKey ? { ...customer, active } : customer
      )
    );
  };

  const columns = [
    { align: "center", title: "Name", dataIndex: "name", width: 140 },
    { align: "center", title: "Payable", dataIndex: "totalPayable", width: 80 },
    { align: "center", title: "Receivable", dataIndex: "totalReceivable", width: 90 },
    {
      align: "center",
      title: "Balance",
      width: 80,
      render: (_, record) => {
        const balance = record.totalReceivable - record.totalPayable;
        const color = balance > 0 ? 'green' : balance < 0 ? 'red' : 'gray';
        return <Tag color={color}>{balance.toLocaleString()} AFN</Tag>;
      }
    },
    { align: "center", title: "Group", dataIndex: "group", width: 120 },
    { align: "center", title: "Province", dataIndex: "province", width: 90 },
    { align: "center", title: "Commission", dataIndex: "commission", width: 120 },
    {
      align: "center",
      title: "State",
      width: 90,
      render: (_, record) => {
        if (record.key === 'guest') return <Tag color="green">Active</Tag>;
        return <Tag color={record?.active ? "green" : "red"}>{record?.active ? "Active" : "Inactive"}</Tag>;
      }
    },
    {
      align: "center",
      title: "Action",
      width: 50,
      render: (_, record) => {
        if (record.key === 'guest') return null;

        const items = [
          {
            key: "profile",
            label: (
              <Link href={"customers/" + record.key}>
                <Space>
                  <FaUser className="text-gray-500" />
                  <span>Profile</span>
                </Space>
              </Link>
            ),
          },
          {
            key: "edit",
            label: (
              <Space>
                <FaUserEdit className="text-gray-500" />
                <span>Edit User</span>
              </Space>
            ),
          },
          {
            key: "addTransaction",
            label: (
              <Space>
                <MdAddToPhotos className="text-gray-500" />
                <span>Add Transaction</span>
              </Space>
            ),
            onClick: () => {
              setSelectedCustomer(record);
              setIsTransactionModalOpen(true);
            },
          },
          { type: "divider" },
          {
            key: "active",
            label: (
              <div onClick={(e) => e.stopPropagation()}>
                <Space>
                  {record?.active ? (
                    <Popconfirm
                      title="Are you sure you want to deactivate this customer?"
                      okText="Deactivate"
                      cancelText="Cancel"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => setCustomerActive(record.key, false)}
                    >
                      <Switch size="small" checked={record?.active} />
                    </Popconfirm>
                  ) : (
                    <Switch
                      size="small"
                      checked={record?.active}
                      onChange={(checked) => setCustomerActive(record.key, checked)}
                    />
                  )}
                  <span>Active</span>
                </Space>
              </div>
            ),
          },
        ];

        return (
          <Dropdown placement="bottomRight" trigger={["click"]} menu={{ items }}>
            <Button type="text"><MoreOutlined /></Button>
          </Dropdown>
        );
      }
    }
  ];

  const displayData = [GUEST_CUSTOMER, ...data];

  return (
    <div className="flex flex-col gap-6 p-4">
      <CustomerDetailsCards
        totalPayable={data.reduce((sum, c) => sum + c.totalPayable, 0)}
        totalReceivable={data.reduce((sum, c) => sum + c.totalReceivable, 0)}
        bills={data.length}
        balance={data.reduce((sum, c) => sum + (c.totalReceivable - c.totalPayable), 0)}
        totalPurchases={data.reduce((sum, c) => sum + c.totalPayable, 0)}
      />

      <div className="flex justify-between flex-wrap gap-3">
        <Form layout="inline">
          <Form.Item>
            <Input placeholder="Search by name" allowClear />
          </Form.Item>

          <Form.Item>
            <Select placeholder="Select Province" style={{ width: 200 }} allowClear>
              {provinces.map(p => <Option key={p.value} value={p.value}>{p.label}</Option>)}
            </Select>
          </Form.Item>

          <Form.Item>
            <Select placeholder="Commission Agent" style={{ width: 200 }} allowClear>
              {commissionAgents.map(a => <Option key={a.value} value={a.value}>{a.label}</Option>)}
            </Select>
          </Form.Item>

          <Form.Item>
            <Select placeholder="Select State" style={{ width: 160 }} allowClear>
              <Option value="active">Active</Option>
              <Option value="inactive">Inactive</Option>
            </Select>
          </Form.Item>
        </Form>

        <div className="flex gap-2">
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => setIsAddPartnerOpen(true)}>Add Customer</Button>
          <Button icon={<PrinterOutlined />} onClick={() => exportPDF(displayData)}>Export PDF</Button>
          <Button onClick={() => exportExcel(displayData)}>Export Excel</Button>
        </div>
      </div>

      <Table
        size="small"
        columns={columns}
        dataSource={displayData}
        pagination={false}
        bordered
        rowKey="key"
      />

      <AddTransaction
        customer={selectedCustomer}
        open={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
      />

      <AddPartnerModal
        open={isAddPartnerOpen}
        onClose={() => {
          setIsAddPartnerOpen(false);
          setEditingCustomer(null);
        }}
        initialData={editingCustomer}
      />
    </div>
  );
};

export default App;