// @ts-nocheck
'use client';
// @ts-nocheck

import { useState } from 'react';
import { Card, Select, Table, Button, Row, Col, Statistic } from 'antd';
import { DownloadOutlined, BarChartOutlined } from '@ant-design/icons';
import BranchBreadcrumb from '../components/BranchBreadcrumb';
import { MOCK_BRANCHES } from '../data/mockBranches';

const { Option } = Select;

export default function BranchReportsPage() {
  const [period, setPeriod] = useState('week');

  const columns = [
    { title: 'Branch', key: 'branch', render: (_, r) => `${r.code} - ${r.name}` },
    { title: 'Output', dataIndex: 'todayOutput', key: 'output' },
    { title: 'Target', dataIndex: 'todayTarget', key: 'target' },
    { title: 'Performance %', dataIndex: 'performanceScore', key: 'perf', render: (v) => `${v}%` },
    { title: 'Last updated', dataIndex: 'lastUpdated', key: 'updated', render: (v) => v ? new Date(v).toLocaleString() : '—' },
  ];

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: 'Reports' }]} />
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-2xl font-bold m-0">Branch Performance Reports</h1>
        <div className="flex gap-2">
          <Select value={period} onChange={setPeriod} style={{ width: 120 }}>
            <Option value="week">This week</Option>
            <Option value="month">This month</Option>
          </Select>
          <Button icon={<DownloadOutlined />}>Export CSV</Button>
          <Button>Export Excel</Button>
          <Button>Export PDF</Button>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Avg. performance" value={Math.round(MOCK_BRANCHES.reduce((s, b) => s + (b.performanceScore || 0), 0) / MOCK_BRANCHES.length)} suffix="%" />
            <p className="text-gray-500 text-xs mt-1">Last updated: {new Date().toLocaleString()}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Total output (today)" value={MOCK_BRANCHES.reduce((s, b) => s + (b.todayOutput || 0), 0)} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Total target (today)" value={MOCK_BRANCHES.reduce((s, b) => s + (b.todayTarget || 0), 0)} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Branches" value={MOCK_BRANCHES.length} />
          </Card>
        </Col>
      </Row>

      <Card title="Branch comparison" extra={<span className="text-gray-500 text-sm">Last updated: {new Date().toLocaleString()}</span>}>
        <Table size="small" columns={columns} dataSource={MOCK_BRANCHES} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>

      <Card title="Trend charts (placeholder)">
        <p className="text-gray-500">Output, defects, downtime trends (integrate with ApexCharts when needed).</p>
      </Card>
    </div>
  );
}
