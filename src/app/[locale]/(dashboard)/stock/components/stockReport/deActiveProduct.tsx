// @ts-nocheck
'use client';
// @ts-nocheck

import { useState, useMemo } from 'react';
import {
  Table,
  Tag,
  Input,
  Select,
  Row,
  Col,
  Typography,
  Card,
  Divider,
  DatePicker,
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const InactiveProductsReport = () => {
  const initialData = [
    {
      key: 1,
      sku: 'PRD-IPH12',
      name: 'iPhone 12',
      category: 'Mobile',
      stock: 5,
      lastTransactionDate: '2025-04-01',
      totalTransactions: 240,
      deactivatedDate: '2025-07-01',
      deactivatedBy: 'Admin',
      reason: 'Model discontinued',
      description:
        'Product was replaced by newer generation and no longer part of sales strategy.',
      status: 'Inactive',
    },
    {
      key: 2,
      sku: 'PRD-SAM10',
      name: 'Samsung S10',
      category: 'Mobile',
      stock: 0,
      lastTransactionDate: '2025-03-15',
      totalTransactions: 180,
      deactivatedDate: '2025-06-10',
      deactivatedBy: 'Manager',
      reason: 'No demand',
      description:
        'Sales volume dropped significantly and supplier stopped production.',
      status: 'Inactive',
    },
  ];

  const [data] = useState(initialData);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [stockFilter, setStockFilter] = useState(null);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (item.status !== 'Inactive') return false;

      // Search
      if (
        search &&
        !(
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.sku.toLowerCase().includes(search.toLowerCase())
        )
      )
        return false;

      // Category
      if (category && item.category !== category) return false;

      // Date Range Filter (Last Transaction)
      if (dateRange) {
        const lastDate = dayjs(item.lastTransactionDate);
        if (
          lastDate.isBefore(dateRange[0]) ||
          lastDate.isAfter(dateRange[1])
        )
          return false;
      }

      // Stock Filter
      if (stockFilter === 'zero' && item.stock !== 0) return false;
      if (stockFilter === 'available' && item.stock === 0) return false;

      return true;
    });
  }, [data, search, category, dateRange, stockFilter]);

  const columns = [
    {
     align:"center", title: 'SKU',
      dataIndex: 'sku',
    },
    {
     align:"center", title: 'Product',
      dataIndex: 'name',
    },
    {
     align:"center", title: 'Category',
      dataIndex: 'category',
    },
    {
     align:"center", title: 'Current Stock',
      dataIndex: 'stock',
      sorter: (a, b) => a.stock - b.stock,
      render: (value) =>
        value > 0 ? (
          <Tag color="orange">{value}</Tag>
        ) : (
          <Tag color="green">0</Tag>
        ),
    },
    {
     align:"center", title: 'Last Transaction',
      dataIndex: 'lastTransactionDate',
      sorter: (a, b) =>
        dayjs(a.lastTransactionDate).unix() -
        dayjs(b.lastTransactionDate).unix(),
      render: (date) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
     align:"center", title: 'Total Transactions',
      dataIndex: 'totalTransactions',
      sorter: (a, b) =>
        a.totalTransactions - b.totalTransactions,
    },
    {
     align:"center", title: 'Deactivated Date',
      dataIndex: 'deactivatedDate',
      render: (date) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
     align:"center", title: 'Deactivated By',
      dataIndex: 'deactivatedBy',
    },
    {
     align:"center", title: 'Reason',
      dataIndex: 'reason',
      render: (reason) => <Tag color="blue">{reason}</Tag>,
    },
    {
     align:"center", title: 'Description',
      dataIndex: 'description',
      ellipsis: true,
    },
  ];

  return (
    <div>

      <Divider titlePlacement='left'>
        Deactivated Products Report
      </Divider>

      <Divider />

      {/* Filters */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Input
            placeholder="Search SKU / Name"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Col>

        <Col span={5}>
          <Select
            placeholder="Category"
            allowClear
            style={{ width: '100%' }}
            onChange={setCategory}
          >
            <Select.Option value="Mobile">
              Mobile
            </Select.Option>
            <Select.Option value="Electronics">
              Electronics
            </Select.Option>
          </Select>
        </Col>

        <Col span={7}>
          <RangePicker
            style={{ width: '100%' }}
            onChange={(value) => setDateRange(value)}
            placeholder={['Last Tx From', 'Last Tx To']}
            />
        </Col>

        <Col span={4}>
          <Select
            placeholder="Stock Status"
            allowClear
            style={{ width: '100%' }}
            onChange={setStockFilter}
            >
            <Select.Option value="zero">
              Zero Stock
            </Select.Option>
            <Select.Option value="available">
              Has Stock
            </Select.Option>
          </Select>
        </Col>
      </Row>

      <Table
      size='small'
      bordered
        columns={columns}
        dataSource={filteredData}
        pagination={false}
       
        />
        </div>
  );
};

export default InactiveProductsReport;
