// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams, useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';
import { Card, Table, Select, DatePicker, Button, Space, Tag, Input } from 'antd';
import { ArrowLeftOutlined, TeamOutlined, FilterOutlined } from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from '../../components/BranchBreadcrumb';
import { getBranchDetail } from '../../data/mockBranches';
import { MOCK_WORKERS } from '../../data/mockBranchDetail';

const { Option } = Select;

const ROLE_COLORS = { manager: 'red', supervisor: 'blue', technician: 'cyan', operator: 'default' };

export default function BranchTeamsPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);
  const [dateRange, setDateRange] = useState(null);
  const [supervisorFilter, setSupervisorFilter] = useState(undefined);
  const [roleFilter, setRoleFilter] = useState(undefined);
  const [searchName, setSearchName] = useState('');

  const workers = useMemo(() => {
    let list = (MOCK_WORKERS || []).filter((w) => w.branchId === branch?.id);
    if (supervisorFilter) list = list.filter((w) => w.supervisor === supervisorFilter);
    if (roleFilter) list = list.filter((w) => w.role === roleFilter);
    if (searchName) list = list.filter((w) => w.name.toLowerCase().includes(searchName.toLowerCase()));
    if (dateRange && dateRange[0] && dateRange[1]) {
      list = list.filter((w) => {
        const d = new Date(w.joinDate);
        return d >= dateRange[0].toDate() && d <= dateRange[1].toDate();
      });
    }
    return list;
  }, [branch?.id, supervisorFilter, roleFilter, searchName, dateRange]);

  const supervisors = useMemo(() => {
    const list = (MOCK_WORKERS || []).filter((w) => w.branchId === branch?.id && w.role === 'supervisor');
    return [...new Set(list.map((w) => w.name))];
  }, [branch?.id]);

  if (!branch) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>Branch not found.</p><Button type="primary" onClick={() => router.push('/branches')}>Back</Button></Card>
      </div>
    );
  }

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name', sorter: (a, b) => a.name.localeCompare(b.name) },
    { title: 'Role', dataIndex: 'role', key: 'role', render: (r) => <Tag color={ROLE_COLORS[r] || 'default'}>{r}</Tag> },
    { title: 'Supervisor', dataIndex: 'supervisor', key: 'supervisor' },
    { title: 'Shift', dataIndex: 'shift', key: 'shift' },
    { title: 'Join Date', dataIndex: 'joinDate', key: 'joinDate', sorter: (a, b) => new Date(a.joinDate) - new Date(b.joinDate) },
  ];

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: 'Teams' }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0 flex items-center gap-2">
          <TeamOutlined /> Teams — {branch.name}
        </h1>
        <Link href={`/branches/${branch.id}`}>
          <Button icon={<ArrowLeftOutlined />}>Back to Branch</Button>
        </Link>
      </div>

      <Card size="small">
        <div className="mb-4 flex flex-wrap gap-3 items-center">
          <FilterOutlined className="text-gray-500" />
          <Input placeholder="Search by name" value={searchName} onChange={(e) => setSearchName(e.target.value)} style={{ width: 180 }} allowClear />
          <Select
            placeholder="Supervisor"
            allowClear
            style={{ width: 160 }}
            value={supervisorFilter}
            onChange={setSupervisorFilter}
          >
            {supervisors.map((s) => (
              <Option key={s} value={s}>{s}</Option>
            ))}
          </Select>
          <Select placeholder="Role" allowClear style={{ width: 140 }} value={roleFilter} onChange={setRoleFilter}>
            <Option value="manager">Manager</Option>
            <Option value="supervisor">Supervisor</Option>
            <Option value="technician">Technician</Option>
            <Option value="operator">Operator</Option>
          </Select>
          <DatePicker.RangePicker value={dateRange} onChange={setDateRange} />
          <Button onClick={() => { setDateRange(null); setSupervisorFilter(undefined); setRoleFilter(undefined); setSearchName(''); }}>Reset</Button>
        </div>
        <Table
          size="small"
          dataSource={workers}
          rowKey="id"
          columns={columns}
          pagination={{ pageSize: 10, showSizeChanger: true }}
        />
      </Card>
    </div>
  );
}
