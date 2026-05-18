// @ts-nocheck
'use client';
// @ts-nocheck

import { useState } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Row,
  Col,
  Upload,
  message,
  Divider,
  InputNumber,
} from 'antd';
import { UploadOutlined, SaveOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import BranchBreadcrumb from '../components/BranchBreadcrumb';
import { REGIONS, FACTORY_TYPES, CURRENCIES, TIMEZONES } from '../data/constants';
import { MOCK_BRANCHES } from '../data/mockBranches';

const { Option } = Select;

// Validation: duplicate code
function isCodeUnique(code, excludeId = null) {
  return !MOCK_BRANCHES.some((b) => b.code === code && b.id !== excludeId);
}

// Phone format: allow + and digits, spaces optional
const PHONE_REG = /^\+?[\d\s-]{10,}$/;

export default function NewBranchPage() {
  const [form] = Form.useForm();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const onFinish = (values) => {
    setLoading(true);
    // Simulate submit; in real app call API
    setTimeout(() => {
      message.success('Branch created successfully');
      setLoading(false);
      router.push('/branches');
    }, 500);
  };

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: 'New Branch' }]} />
      <h1 className="text-2xl font-bold">Create Branch</h1>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          shifts: 2,
          workingDays: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
          capacity: 100,
        }}
      >
        <Card title="Basic Info" className="mb-4">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="code"
                label="Branch Code (unique)"
                rules={[
                  { required: true, message: 'Branch code is required' },
                  {
                    validator: (_, v) =>
                      v && !isCodeUnique(v) ? Promise.reject(new Error('Branch code already exists')) : Promise.resolve(),
                  },
                ]}
              >
                <Input placeholder="e.g. BR-006" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="name" label="Branch Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Kabul Plant" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="region" label="Region" rules={[{ required: true }]}>
                <Select placeholder="Select region">
                  {REGIONS.map((r) => (
                    <Option key={r.value} value={r.value}>{r.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="currency" label="Currency">
                <Select placeholder="Select currency">
                  {CURRENCIES.map((c) => (
                    <Option key={c.value} value={c.value}>{c.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="timezone" label="Timezone">
                <Select placeholder="Select timezone">
                  {TIMEZONES.map((t) => (
                    <Option key={t.value} value={t.value}>{t.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="city" label="City" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="country" label="Country" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="phone"
                label="Phone"
                rules={[
                  { required: true, message: 'Phone is required' },
                  { pattern: PHONE_REG, message: 'Invalid phone format (e.g. +93 700 123 456)' },
                ]}
              >
                <Input placeholder="+93 700 123 456" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="manager" label="Manager">
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Operational Settings" className="mb-4">
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item name="shifts" label="Shifts" rules={[{ required: true }]}>
                <InputNumber min={1} max={3} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="capacity" label="Capacity">
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="factoryType" label="Factory Type">
                <Select placeholder="Select type">
                  {FACTORY_TYPES.map((f) => (
                    <Option key={f.value} value={f.value}>{f.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="workingDays" label="Working Days">
                <Select mode="multiple" placeholder="Select days">
                  {['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => (
                    <Option key={d} value={d}>{d}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Tax / Compliance (optional)" className="mb-4">
          <Form.Item name="taxId" label="Tax ID">
            <Input />
          </Form.Item>
          <Form.Item name="complianceNotes" label="Compliance Notes">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Card>

        <Card title="Upload Documents" className="mb-4">
          <Form.Item name="documents" label="Licenses / Certificates">
            <Upload beforeUpload={() => false} maxCount={5}>
              <Button icon={<UploadOutlined />}>Select files</Button>
            </Upload>
          </Form.Item>
        </Card>

        <div className="flex gap-2">
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
            Create Branch
          </Button>
          <Button onClick={() => router.push('/branches')}>Cancel</Button>
        </div>
      </Form>
    </div>
  );
}
