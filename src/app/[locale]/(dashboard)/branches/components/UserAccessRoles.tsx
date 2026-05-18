// @ts-nocheck
'use client';
// @ts-nocheck

import Link from 'next/link';
import { Card, Table, Tag, Button, Tooltip } from 'antd';
import { UserAddOutlined, LockOutlined } from '@ant-design/icons';
import { ROLES, MODULE_PERMISSIONS } from '../data/constants';

const MOCK_USERS = [
  { id: 1, name: 'Admin User', email: 'admin@company.com', role: 'admin', branches: 'All' },
  { id: 2, name: 'HQ Ops', email: 'hq@company.com', role: 'hq_ops', branches: 'All' },
  { id: 3, name: 'Ahmad Khan', email: 'ahmad@company.com', role: 'branch_manager', branches: 'BR-001' },
  { id: 4, name: 'Viewer', email: 'viewer@company.com', role: 'viewer', branches: 'BR-001, BR-002' },
];

export default function UserAccessRoles({ branchId }) {
  return (
    <Card size="small">
      <div className="mb-4 flex justify-between items-center">
        <span className="text-gray-500">
          <LockOutlined className="mr-2" />
          Role-based access: Admin (everything), HQ Ops (manage + approve), Branch Manager (own branch), Viewer (read-only).
          Scoped access: users see only assigned branches.
        </span>
        <Button type="primary" icon={<UserAddOutlined />}>Add user</Button>
      </div>
      <Table
        size="small"
        dataSource={MOCK_USERS}
        rowKey="id"
        columns={[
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
            title: 'Permissions',
            key: 'perm',
            render: () => (
              <Tooltip title={MODULE_PERMISSIONS.join(', ')}>
                <span className="text-gray-500 text-sm">inventory, production, HR, finance...</span>
              </Tooltip>
            ),
          },
          {
            title: 'Action',
            key: 'action',
            render: (_, record) =>
              branchId ? (
                <Link href={`/branches/${branchId}/users/${record.id}/edit`}>
                  <Button type="link" size="small">Edit</Button>
                </Link>
              ) : (
                <Button type="link" size="small">Edit</Button>
              ),
          },
        ]}
        pagination={false}
      />
    </Card>
  );
}
