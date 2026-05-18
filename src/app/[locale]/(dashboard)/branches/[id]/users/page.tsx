// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams, useRouter } from 'next/navigation';
import { Card, Table, Tag, Button, Space } from 'antd';
import { ArrowLeftOutlined, UserAddOutlined, EditOutlined, LockOutlined } from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from '../../components/BranchBreadcrumb';
import { getBranchDetail } from '../../data/mockBranches';
import { ROLES } from '../../data/constants';

const MOCK_USERS = [
  { id: 1, name: 'Admin User', email: 'admin@company.com', role: 'admin', branches: 'All' },
  { id: 2, name: 'HQ Ops', email: 'hq@company.com', role: 'hq_ops', branches: 'All' },
  { id: 3, name: 'Ahmad Khan', email: 'ahmad@company.com', role: 'branch_manager', branches: 'BR-001' },
  { id: 4, name: 'Viewer', email: 'viewer@company.com', role: 'viewer', branches: 'BR-001, BR-002' },
];

export default function BranchUsersPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);

  if (!branch) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>Branch not found.</p><Button type="primary" onClick={() => router.push('/branches')}>Back</Button></Card>
      </div>
    );
  }

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (r) => {
        const config = ROLES.find((x) => x.value === r);
        return <Tag color={r === 'admin' ? 'red' : r === 'hq_ops' ? 'blue' : 'default'}>{config?.label || r}</Tag>;
      },
    },
    { title: 'Assigned branches', dataIndex: 'branches', key: 'branches' },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Link href={`/branches/${branch.id}/users/${record.id}/edit`}>
          <Button type="link" size="small" icon={<EditOutlined />}>Edit</Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: 'User Access & Roles' }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0 flex items-center gap-2">
          <LockOutlined /> User Access & Roles — {branch.name}
        </h1>
        <Space>
          <Button type="primary" icon={<UserAddOutlined />}>Add user</Button>
          <Link href={`/branches/${branch.id}`}>
            <Button icon={<ArrowLeftOutlined />}>Back to Branch</Button>
          </Link>
        </Space>
      </div>

      <Card size="small">
        <p className="text-gray-500 text-sm mb-4">
          Role-based access: Admin (everything), HQ Ops (manage + approve), Branch Manager (own branch), Viewer (read-only). Scoped access: users see only assigned branches.
        </p>
        <Table
          size="small"
          dataSource={MOCK_USERS}
          rowKey="id"
          columns={columns}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
}
