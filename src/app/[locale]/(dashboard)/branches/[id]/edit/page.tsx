// @ts-nocheck
'use client';
// @ts-nocheck

import { useEffect, useState } from 'react';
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
  InputNumber,
} from 'antd';
import { UploadOutlined, SaveOutlined } from '@ant-design/icons';
import { useRouter, useParams } from 'next/navigation';
import BranchBreadcrumb from '../../components/BranchBreadcrumb';
import { REGIONS, FACTORY_TYPES, CURRENCIES, TIMEZONES } from '../../data/constants';
import { getBranchDetail, MOCK_BRANCHES } from '../../data/mockBranches';

const { Option } = Select;

function isCodeUnique(code, excludeId) {
  return !MOCK_BRANCHES.some((b) => b.code === code && b.id !== excludeId);
}

const PHONE_REG = /^\+?[\d\s-]{10,}$/;

export default function EditBranchPage() {
  const [form] = Form.useForm();
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const branch = getBranchDetail(params?.id);

  useEffect(() => {
    if (branch) {
      form.setFieldsValue({
        code: branch.code,
        name: branch.name,
        region: branch.region,
        currency: branch.currency || 'AFN',
        timezone: branch.timezone || 'Asia/Kabul',
        city: branch.city,
        country: branch.country,
        phone: branch.phone,
        manager: branch.manager,
        shifts: branch.teams?.shifts ?? 2,
        capacity: branch.capacity ?? 100,
        factoryType: branch.factoryType,
        workingDays: branch.workingDays || ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
      });
    }
  }, [branch, form]);

  const onFinish = (values) => {
    setLoading(true);
    setTimeout(() => {
      message.success('Branch updated successfully');
      setLoading(false);
      router.push(`/branches/${params?.id}`);
    }, 500);
  };

  if (!branch) {
    return (
      <div>
        <BranchBreadcrumb />
        <Card><p>Branch not found.</p><Button onClick={() => router.push('/branches')}>Back</Button></Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <BranchBreadcrumb items={[{ title: branch.name }, { title: 'Edit' }]} />
      <h1 className="text-2xl font-bold">Edit Branch: {branch.name}</h1>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Card title="Basic Info" className="mb-4">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="code"
                label="Branch Code (unique)"
                rules={[
                  { required: true },
                  {
                    validator: (_, v) =>
                      v && !isCodeUnique(v, branch.id) ? Promise.reject(new Error('Branch code already exists')) : Promise.resolve(),
                  },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="name" label="Branch Name" rules={[{ required: true }]}>
                <Input />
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
                  { required: true },
                  { pattern: PHONE_REG, message: 'Invalid phone format' },
                ]}
              >
                <Input />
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

        <Card title="Upload Documents" className="mb-4">
          <Form.Item
            name="documents"
            label="Licenses / Certificates"
            valuePropName="fileList"
            getValueFromEvent={(e) => {
              if (Array.isArray(e)) {
                return e;
              }
              return e?.fileList;
            }}
          >
            <Upload
              beforeUpload={() => false}
              maxCount={5}
              multiple
            >
              <Button icon={<UploadOutlined />}>Select files</Button>
            </Upload>
          </Form.Item>
        </Card>


        <div className="flex gap-2">
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
            Save Changes
          </Button>
          <Button onClick={() => router.push(`/branches/${params?.id}`)}>Cancel</Button>
        </div>
      </Form>
    </div>
  );
}
