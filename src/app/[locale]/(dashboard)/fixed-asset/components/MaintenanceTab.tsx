// @ts-nocheck
"use client";
// @ts-nocheck
// Maintenance Tab - Fixed Assets
// Shows maintenance records and allows adding new
import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Button, Modal, Form, Input, InputNumber, DatePicker, Tooltip, Popover, message, Empty, Select, Row, Col } from 'antd';
import { QuestionCircleOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;

// Mock data
const mockMaintenance = [
  {
    id: '1',
    assetId: '1',
    date: '2023-02-10',
    cost: 5000,
    vendor: 'Kabul Workshop',
    notes: 'Fixed diesel generator',
  },
];

let nextMaintenanceId = 2;

// Mock API functions
const fetchAssets = async () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([
      { id: '1', name: 'Flour Machine' },
      { id: '2', name: 'Diesel Generator' },
    ]), 500);
  });
};

const fetchMaintenance = async (assetId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = assetId ? mockMaintenance.filter(m => String(m.assetId) === String(assetId)) : mockMaintenance;
      resolve(data);
    }, 500);
  });
};

const createMaintenance = async (maintenance) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newRecord = { ...maintenance, id: String(nextMaintenanceId++), assetId: String(maintenance.assetId) };
      mockMaintenance.push(newRecord);
      resolve(newRecord);
    }, 500);
  });
};

export default function MaintenanceTab({ assetId, asset }) {
  const [records, setRecords] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [assetsData, maintenanceData] = await Promise.all([
        fetchAssets(),
        fetchMaintenance() // Load all maintenance records
      ]);
      setAssets(assetsData);
      setRecords(maintenanceData);
    } catch (error) {
      message.error('خطا در بارگذاری داده‌ها');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdd = async (values) => {
    setLoading(true);
    try {
      const newRecord = {
        ...values,
        date: values.date.format('YYYY-MM-DD'),
      };
      await createMaintenance(newRecord);
      await loadData();
      form.resetFields();
      setModalOpen(false);
      message.success('رکورد تعمیر اضافه شد');
    } catch (error) {
      message.error('خطا در اضافه کردن رکورد');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'دارایی',
      dataIndex: 'assetId',
      render: (assetId) => assets.find(a => String(a.id) === String(assetId))?.name || assetId,
    },
    {
      title: 'تاریخ',
      dataIndex: 'date',
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
      render: (date) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: 'هزینه',
      dataIndex: 'cost',
      sorter: (a, b) => a.cost - b.cost,
      render: (cost) => `${cost?.toLocaleString()} افغانی`,
    },
    {
      title: 'فروشنده',
      dataIndex: 'vendor',
      filters: [...new Set(records.map(r => r.vendor))].map(v => ({ text: v, value: v })),
      onFilter: (value, record) => record.vendor === value,
    },
    {
      title: 'یادداشت‌ها',
      dataIndex: 'notes',
    },
  ];

  return (
    <Card title="تاریخچه تعمیرات" className="mb-4">
      <div className="mb-4">
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalOpen(true)}
          size="large"
        >
          تعمیر اضافه کن
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={records}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 5 }}
        bordered
        size="small"
        locale={{
          emptyText: <Empty description="هیچ رکورد تعمیری وجود ندارد" />,
        }}
      />

      <Modal
        title="تعمیر اضافه کن"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAdd}
          className="space-y-4"
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label={
                  <span>
                    دارایی را انتخاب کن{' '}
                    <Popover
                      content="دارایی‌ای که تعمیر آن انجام شده. مثال: ماشین آرد یا ژنراتور دیزل."
                    >
                      <QuestionCircleOutlined style={{ color: 'blue' }} />
                    </Popover>
                  </span>
                }
                name="assetId"
                rules={[{ required: true, message: 'انتخاب دارایی اجباری است' }]}
                initialValue={assetId}
              >
                <Select
                  placeholder="دارایی را انتخاب کنید"
                  size="large"
                  loading={loading}
                >
                  {assets.map(a => (
                    <Option key={a.id} value={a.id}>
                      {a.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label={
                  <span>
                    تاریخ تعمیر{' '}
                    <Popover
                      content="تاریخ انجام تعمیر. مثال: ۱۴۰۲-۱۱-۲۰ برای تعمیر ژنراتور."
                    >
                      <QuestionCircleOutlined style={{ color: 'blue' }} />
                    </Popover>
                  </span>
                }
                name="date"
                rules={[{ required: true, message: 'تاریخ اجباری است' }]}
              >
                <DatePicker
                  className="w-full"
                  size="large"
                  placeholder="تاریخ را انتخاب کنید"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label={
                  <span>
                    هزینه تعمیر{' '}
                    <Popover
                      content="هزینه تعمیر. مثال: ۵۰۰۰ افغانی برای تعمیر ژنراتور دیزل."
                    >
                      <QuestionCircleOutlined style={{ color: 'blue' }} />
                    </Popover>
                  </span>
                }
                name="cost"
                rules={[
                  { required: true, message: 'هزینه اجباری است' },
                  { type: 'number', min: 1, message: 'هزینه باید بیشتر از ۰ باشد' }
                ]}
              >
                <InputNumber
                  min={1}
                  className="w-full"
                  size="large"
                  placeholder="مثال: ۵۰۰۰"
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                  addonAfter="افغانی"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={
                  <span>
                    فروشنده یا تعمیرکار{' '}
                    <Popover
                      content="کسی که تعمیر را انجام داد. مثال: کارگاه کابل یا تعمیرکار محلی."
                    >
                      <QuestionCircleOutlined style={{ color: 'blue' }} />
                    </Popover>
                  </span>
                }
                name="vendor"
                rules={[{ required: true, message: 'فروشنده اجباری است' }]}
              >
                <Input
                  size="large"
                  placeholder="مثال: کارگاه کابل"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={
                  <span>
                    یادداشت‌ها{' '}
                    <Popover
                      content="جزئیات تعمیر. مثال: روغن را عوض کردم، سیم‌ها را درست کردم."
                    >
                      <QuestionCircleOutlined style={{ color: 'blue' }} />
                    </Popover>
                  </span>
                }
                name="notes"
              >
                <Input.TextArea
                  rows={1}
                  size="large"
                  placeholder="جزئیات تعمیر را بنویسید"
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className="w-full"
              size="large"
            >
              ذخیره کن
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
