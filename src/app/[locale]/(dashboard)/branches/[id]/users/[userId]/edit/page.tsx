// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Button, message } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import Link from 'next/link';
import BranchBreadcrumb from '../../../../components/BranchBreadcrumb';
import { getBranchDetail } from '../../../../data/mockBranches';
import { ROLES } from '../../../../data/constants';

const { Option } = Select;

const MOCK_USERS = [
  { id: 1, name: 'Admin User', email: 'admin@company.com', role: 'admin', branches: 'All' },
  { id: 2, name: 'HQ Ops', email: 'hq@company.com', role: 'hq_ops', branches: 'All' },
  { id: 3, name: 'Ahmad Khan', email: 'ahmad@company.com', role: 'branch_manager', branches: 'BR-001' },
  { id: 4, name: 'Viewer', email: 'viewer@company.com', role: 'viewer', branches: 'BR-001, BR-002' },
];

export default function UserEditPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);
  const userId = Number(params?.userId);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const user = MOCK_USERS.find((u) => u.id === userId);

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        name: user.name,
        email: user.email,
        role: user.role,
        branches: user.branches,
      });
    }
  }, [user, form]);

  const onFinish = (values) => {
    setLoading(true);
    setTimeout(() => {
      message.success('User updated successfully.');
      setLoading(false);
      router.push(`/branches/${params?.id}/users`);
    }, 500);
  };

  if (!branch || !user) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>User or branch not found.</p><Button onClick={() => router.push('/branches')}>Back</Button></Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: <Link href={`/branches/${branch.id}/users`}>Users</Link> }, { title: 'Edit user' }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0">Edit user — {user.name}</h1>
        <Link href={`/branches/${branch.id}/users`}>
          <Button icon={<ArrowLeftOutlined />}>Back to Users</Button>
        </Link>
      </div>

      <Card size="small">
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="Full name" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="email@company.com" />
          </Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Select placeholder="Select role">
              {ROLES.map((r) => (
                <Option key={r.value} value={r.value}>{r.label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="branches" label="Assigned branches">
            <Input placeholder="e.g. BR-001, BR-002 or All" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>Save changes</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
