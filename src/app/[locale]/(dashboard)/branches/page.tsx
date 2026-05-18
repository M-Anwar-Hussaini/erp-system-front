// @ts-nocheck
'use client';
// @ts-nocheck

import { useState, useMemo } from 'react';
import {
  Card,
  Input,
  Select,
  Table,
  Button,
  Tabs,
  Space,
  Row,
  Col,
  Avatar,
  Badge,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  StarOutlined,
  StarFilled,
  BarChartOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from './components/BranchBreadcrumb';
import BranchStatusBadge from './components/BranchStatusBadge';
import AlertsCell from './components/AlertsCell';
import {
  MOCK_BRANCHES,
} from './data/mockBranches';
import {
  REGIONS,
  FACTORY_TYPES,
  COMPLIANCE_STATUS,
  SORT_OPTIONS,
} from './data/constants';

const { Option } = Select;

function formatDateTime(str) {
  if (!str) return '—';
  try {
    const d = new Date(str);
    return d.toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return str;
  }
}

export default function BranchesPage() {
  const [search, setSearch] = useState('');
  const [activeRegion, setActiveRegion] = useState('all');
  const [statusFilter, setStatusFilter] = useState(undefined);
  const [regionFilter, setRegionFilter] = useState(undefined);
  const [factoryFilter, setFactoryFilter] = useState(undefined);
  const [complianceFilter, setComplianceFilter] = useState(undefined);
  const [capacityRange, setCapacityRange] = useState(undefined);
  const [sortBy, setSortBy] = useState('last_updated');
  const [pinned, setPinned] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        return JSON.parse(localStorage.getItem('branchPinned') || '[]');
      } catch { return []; }
    }
    return [];
  });

  const togglePin = (id) => {
    const next = pinned.includes(id) ? pinned.filter((x) => x !== id) : [...pinned, id];
    setPinned(next);
    if (typeof window !== 'undefined') localStorage.setItem('branchPinned', JSON.stringify(next));
  };

  const filteredAndSorted = useMemo(() => {
    let list = [...MOCK_BRANCHES];
    const s = (search || '').toLowerCase();
    if (s) {
      list = list.filter(
        (b) =>
          (b.name && b.name.toLowerCase().includes(s)) ||
          (b.code && b.code.toLowerCase().includes(s)) ||
          (b.city && b.city.toLowerCase().includes(s)) ||
          (b.manager && b.manager.toLowerCase().includes(s)) ||
          (b.phone && b.phone.includes(s))
      );
    }
    if (activeRegion && activeRegion !== 'all') {
      list = list.filter((b) => b.region === activeRegion);
    }
    if (statusFilter) list = list.filter((b) => b.status === statusFilter);
    if (regionFilter) list = list.filter((b) => b.region === regionFilter);
    if (factoryFilter) list = list.filter((b) => b.factoryType === factoryFilter);
    if (complianceFilter) list = list.filter((b) => b.complianceStatus === complianceFilter);
    if (capacityRange) {
      const [min, max] = capacityRange.split('-').map(Number);
      list = list.filter((b) => b.capacity >= min && (max ? b.capacity <= max : true));
    }
    if (sortBy === 'performance') {
      list.sort((a, b) => (b.performanceScore || 0) - (a.performanceScore || 0));
    } else if (sortBy === 'alerts_count') {
      list.sort((a, b) => {
        const ac = (a.alerts || []).reduce((sum, x) => sum + (x.count || 0), 0);
        const bc = (b.alerts || []).reduce((sum, x) => sum + (x.count || 0), 0);
        return bc - ac;
      });
    } else {
      list.sort((a, b) => new Date(b.lastUpdated || 0) - new Date(a.lastUpdated || 0));
    }
    return list;
  }, [
    search,
    activeRegion,
    statusFilter,
    regionFilter,
    factoryFilter,
    complianceFilter,
    capacityRange,
    sortBy,
  ]);

  const columns = [
    {
      title: 'Branch',
      key: 'branch',
      width: 200,
      fixed: 'left',
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={pinned.includes(record.id) ? <StarFilled className="text-amber-500" /> : <StarOutlined />}
            onClick={() => togglePin(record.id)}
          />
          <Link href={`/branches/${record.id}`} className="font-medium text-blue-600 hover:underline">
            {record.code} / {record.name}
          </Link>
        </Space>
      ),
    },
    {
      title: 'Location',
      key: 'location',
      render: (_, r) => (
        <span>
          {r.city}, {r.country}
        </span>
      ),
    },
    { title: 'Manager', dataIndex: 'manager', key: 'manager' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <BranchStatusBadge status={status} />,
    },
    {
      title: 'Today Output / Target',
      key: 'output',
      render: (_, r) => (
        <span>
          {r.todayOutput} / {r.todayTarget}
        </span>
      ),
    },
    {
      title: 'Alerts',
      key: 'alerts',
      render: (_, r) => <AlertsCell alerts={r.alerts} />,
    },
    {
      title: 'Last Sync',
      dataIndex: 'lastSync',
      key: 'lastSync',
      render: (v) => formatDateTime(v),
    },
    {
      title: 'Last Report',
      dataIndex: 'lastReportTime',
      key: 'lastReportTime',
      render: (v) => formatDateTime(v),
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_, r) => (
        <Link href={`/branches/${r.id}`}>
          <Button type="link" size="small">
            View
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0">Branches</h1>
        <Space>
          <Link href="/branches/reports">
            <Button icon={<BarChartOutlined />}>Reports</Button>
          </Link>
          <Link href="/branches/new">
            <Button type="primary" icon={<PlusOutlined />}>
              Create Branch
            </Button>
          </Link>
        </Space>
      </div>

      {/* Summary cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Card.Meta
              avatar={<Avatar icon={<BarChartOutlined />} className="bg-blue-100 text-blue-600" />}
              title="Total Branches"
              description={MOCK_BRANCHES.length}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Card.Meta
              avatar={<Avatar className="bg-green-100 text-green-600">O</Avatar>}
              title="Open"
              description={MOCK_BRANCHES.filter((b) => b.status === 'open').length}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Card.Meta
              avatar={<Avatar className="bg-orange-100 text-orange-600">M</Avatar>}
              title="Maintenance"
              description={MOCK_BRANCHES.filter((b) => b.status === 'maintenance').length}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Card.Meta
              avatar={<Badge count={MOCK_BRANCHES.reduce((s, b) => s + (b.alerts || []).reduce((t, a) => t + (a.count || 0), 0), 0)}>
                <Avatar className="bg-red-100 text-red-600">!</Avatar>
              </Badge>}
              title="Total Alerts"
              description="Active"
            />
          </Card>
        </Col>
      </Row>

      {/* Region tabs + filters */}
      <Card size="small">
        <Tabs
          activeKey={activeRegion}
          onChange={setActiveRegion}
          items={[
            { key: 'all', label: 'All Regions' },
            ...REGIONS.map((r) => ({ key: r.value, label: r.label })),
          ]}
          className="mb-4"
        />

        <Space wrap size="middle" className="mb-4">
          <Input
            placeholder="Search: name, code, city, manager, phone"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 280 }}
            allowClear
          />
          <Select
            placeholder="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 120 }}
            allowClear
          >
            <Option value="open">Active</Option>
            <Option value="closed">Inactive</Option>
            <Option value="maintenance">Maintenance</Option>
          </Select>
          <Select
            placeholder="Region"
            value={regionFilter}
            onChange={setRegionFilter}
            style={{ width: 120 }}
            allowClear
          >
            {REGIONS.map((r) => (
              <Option key={r.value} value={r.value}>{r.label}</Option>
            ))}
          </Select>
          <Select
            placeholder="Factory type"
            value={factoryFilter}
            onChange={setFactoryFilter}
            style={{ width: 140 }}
            allowClear
          >
            {FACTORY_TYPES.map((f) => (
              <Option key={f.value} value={f.value}>{f.label}</Option>
            ))}
          </Select>
          <Select
            placeholder="Capacity"
            value={capacityRange}
            onChange={setCapacityRange}
            style={{ width: 140 }}
            allowClear
          >
            <Option value="0-100">0 - 100</Option>
            <Option value="101-300">101 - 300</Option>
            <Option value="301-500">301 - 500</Option>
            <Option value="501-">500+</Option>
          </Select>
          <Select
            placeholder="Compliance"
            value={complianceFilter}
            onChange={setComplianceFilter}
            style={{ width: 140 }}
            allowClear
          >
            {COMPLIANCE_STATUS.map((c) => (
              <Option key={c.value} value={c.value}>{c.label}</Option>
            ))}
          </Select>
          <Select
            placeholder="Sort by"
            value={sortBy}
            onChange={setSortBy}
            style={{ width: 150 }}
            options={SORT_OPTIONS}
          />
        </Space>

        <Table
          size="small"
          columns={columns}
          dataSource={filteredAndSorted}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Total ${t} branches` }}
        />
      </Card>
    </div>
  );
}
