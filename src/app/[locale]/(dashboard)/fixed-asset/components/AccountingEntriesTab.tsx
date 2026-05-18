// @ts-nocheck
"use client";
// @ts-nocheck
// Accounting Entries Tab - Fixed Assets
// Shows journal entries for asset (purchase, depreciation, disposal)
import React, { useState, useMemo } from 'react';
import { Card, Table, Tabs, Button, Select, DatePicker, Space, message } from 'antd';
import { FilePdfOutlined, FileExcelOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const { TabPane } = Tabs;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Sample data for demonstration
const entries = [
  {
    id: 1,
    date: '2022-01-10',
    type: 'Purchase',
    account: 'Fixed Asset',
    debit: 100000,
    credit: 0,
    description: 'Bought Flour Machine',
  },
  {
    id: 2,
    date: '2022-02-15',
    type: 'Purchase',
    account: 'Cash',
    debit: 0,
    credit: 100000,
    description: 'Payment for Flour Machine',
  },
  {
    id: 3,
    date: '2023-01-10',
    type: 'Depreciation',
    account: 'Depreciation Expense',
    debit: 20000,
    credit: 0,
    description: 'Annual depreciation',
  },
  {
    id: 4,
    date: '2023-01-10',
    type: 'Depreciation',
    account: 'Accumulated Depreciation',
    debit: 0,
    credit: 20000,
    description: 'Accumulated depreciation',
  },
  {
    id: 5,
    date: '2024-01-10',
    type: 'Depreciation',
    account: 'Depreciation Expense',
    debit: 20000,
    credit: 0,
    description: 'Annual depreciation',
  },
  {
    id: 6,
    date: '2024-01-10',
    type: 'Depreciation',
    account: 'Accumulated Depreciation',
    debit: 0,
    credit: 20000,
    description: 'Accumulated depreciation',
  },
  {
    id: 7,
    date: '2025-01-10',
    type: 'Disposal',
    account: 'Fixed Asset',
    debit: 0,
    credit: 80000,
    description: 'Disposed Flour Machine',
  },
  {
    id: 8,
    date: '2025-01-10',
    type: 'Disposal',
    account: 'Accumulated Depreciation',
    debit: 20000,
    credit: 0,
    description: 'Remove accumulated depreciation',
  },
  {
    id: 9,
    date: '2025-01-10',
    type: 'Disposal',
    account: 'Cash',
    debit: 12000,
    credit: 0,
    description: 'Proceeds from disposal',
  },
  {
    id: 10,
    date: '2025-01-10',
    type: 'Disposal',
    account: 'Loss on Disposal',
    debit: 8000,
    credit: 0,
    description: 'Loss on asset disposal',
  },
];

export default function AccountingEntriesTab({ asset }) {
  const [activeTab, setActiveTab] = useState('all');
  const [filterType, setFilterType] = useState('');
  const [dateRange, setDateRange] = useState(null);

  const filteredEntries = useMemo(() => {
    let data = entries;

    if (activeTab !== 'all') {
      data = data.filter(entry => entry.type.toLowerCase() === activeTab);
    }

    if (filterType) {
      data = data.filter(entry => entry.type === filterType);
    }

    if (dateRange) {
      const [start, end] = dateRange;
      data = data.filter(entry => {
        const entryDate = dayjs(entry.date);
        return entryDate.isAfter(start.subtract(1, 'day')) && entryDate.isBefore(end.add(1, 'day'));
      });
    }

    return data;
  }, [activeTab, filterType, dateRange]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.text('ورودهای حسابداری', 20, 10);
    
    const tableData = filteredEntries.map(entry => [
      entry.date,
      entry.type,
      entry.account,
      entry.debit || '',
      entry.credit || '',
      entry.description
    ]);

    doc.autoTable({
      head: [['تاریخ', 'نوع', 'حساب', 'بدهکار', 'بستانکار', 'توضیحات']],
      body: tableData,
      startY: 20,
    });

    doc.save('accounting-entries.pdf');
    message.success('گزارش PDF تولید شد');
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredEntries);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'ورودها');
    XLSX.writeFile(workbook, 'accounting-entries.xlsx');
    message.success('گزارش Excel تولید شد');
  };

  const columns = [
    { title: 'تاریخ', dataIndex: 'date', sorter: (a, b) => new Date(a.date) - new Date(b.date) },
    { title: 'نوع', dataIndex: 'type', filters: [
      { text: 'خرید', value: 'Purchase' },
      { text: 'استهلاک', value: 'Depreciation' },
      { text: 'فروش', value: 'Disposal' },
    ], onFilter: (value, record) => record.type === value },
    { title: 'حساب', dataIndex: 'account' },
    { title: 'بدهکار', dataIndex: 'debit', render: v => v ? v.toLocaleString() + ' افغانی' : '', sorter: (a, b) => a.debit - b.debit },
    { title: 'بستانکار', dataIndex: 'credit', render: v => v ? v.toLocaleString() + ' افغانی' : '', sorter: (a, b) => a.credit - b.credit },
    { title: 'توضیحات', dataIndex: 'description' },
  ];

  return (
    <Card title="ورودهای حسابداری" className="mb-4">
      <Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
        <TabPane tab="همه" key="all">
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Space>
              <Select placeholder="نوع را فیلتر کن" style={{ width: 150 }} allowClear onChange={setFilterType}>
                <Option value="Purchase">خرید</Option>
                <Option value="Depreciation">استهلاک</Option>
                <Option value="Disposal">فروش</Option>
              </Select>
              <RangePicker onChange={setDateRange} placeholder={['از تاریخ', 'تا تاریخ']} />
              <Button icon={<FilePdfOutlined />} onClick={handleExportPDF}>گزارش PDF</Button>
              <Button icon={<FileExcelOutlined />} onClick={handleExportExcel}>گزارش Excel</Button>
            </Space>
            <Table 
              columns={columns} 
              dataSource={filteredEntries} 
              rowKey="id" 
              pagination={{ pageSize: 10 }} 
              bordered 
              size="middle" 
            />
          </Space>
        </TabPane>
        <TabPane tab="خرید" key="purchase">
          <Table 
            columns={columns} 
            dataSource={filteredEntries} 
            rowKey="id" 
            pagination={{ pageSize: 10 }} 
            bordered 
            size="middle" 
          />
        </TabPane>
        <TabPane tab="استهلاک" key="depreciation">
          <Table 
            columns={columns} 
            dataSource={filteredEntries} 
            rowKey="id" 
            pagination={{ pageSize: 10 }} 
            bordered 
            size="middle" 
          />
        </TabPane>
        <TabPane tab="فروش" key="disposal">
          <Table 
            columns={columns} 
            dataSource={filteredEntries} 
            rowKey="id" 
            pagination={{ pageSize: 10 }} 
            bordered 
            size="middle" 
          />
        </TabPane>
      </Tabs>

      <div className="text-xs text-gray-500 mt-2">
        تمام ورودهای حسابداری برای این دارایی را نشان می‌دهد. مثال: خرید، استهلاک، فروش.
      </div>
    </Card>
  );
}
