// @ts-nocheck
'use client';
// @ts-nocheck

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Card, Table, Button, Tag, Select, Input, Modal, Form, message, Space } from 'antd';
import { ArrowLeftOutlined, WarningOutlined, PlusOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BranchBreadcrumb from '../../components/BranchBreadcrumb';
import { getBranchDetail } from '../../data/mockBranches';
import { MOCK_TICKETS } from '../../data/mockBranchDetail';
import { ALERT_TYPES } from '../../data/constants';

const { Option } = Select;

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'investigating', label: 'Investigating' },
  { value: 'resolved', label: 'Resolved' },
];

export default function BranchTicketsPage() {
  const params = useParams();
  const router = useRouter();
  const branch = getBranchDetail(params?.id);
  const [tickets, setTickets] = useState(MOCK_TICKETS.filter((t) => t.branchId === branch?.id));
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [form] = Form.useForm();

  const onCreateTicket = (values) => {
    const newTicket = {
      id: Date.now(),
      type: values.type,
      title: values.title,
      status: 'new',
      priority: values.priority || 'medium',
      createdAt: new Date().toISOString(),
      branchId: branch?.id,
      createdBy: 'Current User',
    };
    setTickets((prev) => [newTicket, ...prev]);
    form.resetFields();
    setCreateModalOpen(false);
    message.success('Ticket created.');
  };

  if (!branch) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>Branch not found.</p><Button type="primary" onClick={() => router.push('/branches')}>Back</Button></Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: 'Issues & Alerts' }]} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold m-0 flex items-center gap-2">
          <WarningOutlined /> Issues & Alerts — {branch.name}
        </h1>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>Create ticket</Button>
          <Link href={`/branches/${branch.id}`}>
            <Button icon={<ArrowLeftOutlined />}>Back to Branch</Button>
          </Link>
        </Space>
      </div>

      <Card size="small">
        <Table
          size="small"
          dataSource={tickets}
          rowKey="id"
          onRow={(record) => ({ onClick: () => router.push(`/branches/${branch.id}/tickets/${record.id}`), style: { cursor: 'pointer' } })}
          columns={[
            { title: 'Type', dataIndex: 'type', key: 'type', render: (t) => <Tag color={ALERT_TYPES[t]?.color || 'default'}>{ALERT_TYPES[t]?.label || t}</Tag> },
            { title: 'Title', dataIndex: 'title', key: 'title' },
            { title: 'Priority', dataIndex: 'priority', key: 'priority', render: (p) => <Tag color={p === 'critical' ? 'red' : p === 'high' ? 'orange' : 'default'}>{p}</Tag> },
            { title: 'Status', dataIndex: 'status', key: 'status' },
            { title: 'Created by', dataIndex: 'createdBy', key: 'createdBy' },
            { title: 'Created', dataIndex: 'createdAt', key: 'createdAt', render: (v) => new Date(v).toLocaleString() },
          ]}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal title="Create ticket" open={createModalOpen} onCancel={() => setCreateModalOpen(false)} footer={null} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={onCreateTicket}>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select placeholder="Select type">
              {Object.entries(ALERT_TYPES).map(([value, { label }]) => (
                <Option key={value} value={value}>{label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="priority" label="Priority">
            <Select placeholder="Select priority">
              <Option value="low">Low</Option>
              <Option value="medium">Medium</Option>
              <Option value="high">High</Option>
              <Option value="critical">Critical</Option>
            </Select>
          </Form.Item>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input placeholder="Brief description" />
          </Form.Item>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setCreateModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Create</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
