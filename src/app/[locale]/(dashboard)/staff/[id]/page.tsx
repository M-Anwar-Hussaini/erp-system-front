// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  Table,
  Button,
  Space,
  Tabs,
  Descriptions,
  Form,
  Input,
  Select,
  InputNumber,
  Modal,
  message,
  Typography,
  Tag,
  Avatar,
} from 'antd';
import {
  UserOutlined,
  EditOutlined,
  CalendarOutlined,
  DollarOutlined,
  FileTextOutlined,
  SaveOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import StaffBreadcrumb from '../components/StaffBreadcrumb';
import {
  getStaffById,
  updateStaff,
  getStaffAttendance,
  getStaffSalaryHistory,
  getBaseHours,
  DEPARTMENTS,
  ROLES,
} from '../data/mockStaff';

const { Option } = Select;
const { Text } = Typography;
const BASE_HOURS = 8;

function formatDate(str) {
  if (!str) return '—';
  try {
    return new Date(str).toLocaleDateString(undefined, { dateStyle: 'medium' });
  } catch {
    return str;
  }
}

function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount ?? 0);
}

function timeToMinutes(t) {
  if (!t || typeof t !== 'string') return 0;
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatRemaining(mins) {
  if (mins <= 0) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function computeHoursAndRemaining(checkIn, checkOut) {
  const workedMins = timeToMinutes(checkOut) - timeToMinutes(checkIn);
  const workedHours = Math.round((workedMins / 60) * 10) / 10;
  const remainingMins = Math.max(0, BASE_HOURS * 60 - workedMins);
  return { workedHours, remaining: formatRemaining(remainingMins), remainingMins };
}

export default function StaffDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;
  const staff = id ? getStaffById(id) : null;

  const [staffForm] = Form.useForm();
  const [salaryForm] = Form.useForm();
  const [staffEditModalOpen, setStaffEditModalOpen] = useState(false);
  const [salaryEditModalOpen, setSalaryEditModalOpen] = useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [salaryHistory, setSalaryHistory] = useState([]);

  useEffect(() => {
    if (!id) return;
    setAttendanceRecords(getStaffAttendance(id));
    setSalaryHistory(getStaffSalaryHistory(id));
  }, [id]);

  const updateAttendanceRecord = (date, field, value) => {
    setAttendanceRecords((prev) =>
      prev.map((r) => {
        if (r.date !== date) return r;
        const updated = { ...r, [field]: value };
        const { workedHours, remaining, remainingMins } = computeHoursAndRemaining(updated.checkIn, updated.checkOut);
        return { ...updated, hours: workedHours, remaining, remainingMins };
      })
    );
  };

  const handleSaveStaff = () => {
    staffForm.validateFields().then((values) => {
      updateStaff(id, values);
      message.success('Staff data saved.');
      setStaffEditModalOpen(false);
    }).catch(() => {});
  };

  const handleSaveSalary = () => {
    salaryForm.validateFields().then((values) => {
      updateStaff(id, { salary: values.salary, currency: values.currency || 'USD' });
      message.success('Salary updated.');
      setSalaryEditModalOpen(false);
      setSalaryHistory(getStaffSalaryHistory(id));
    }).catch(() => {});
  };

  if (!staff) {
    return (
      <div className="flex flex-col gap-4">
        <StaffBreadcrumb />
        <Card>
          <Typography.Text type="secondary">Staff member not found.</Typography.Text>
          <br />
          <Button type="primary" className="mt-2" onClick={() => router.push('/staff')}>
            Back to Staff
          </Button>
        </Card>
      </div>
    );
  }

  const staffTab = (
    <div className="pt-2">
      <div className="flex justify-end mb-2">
        <Button type="primary" icon={<EditOutlined />} onClick={() => {
          staffForm.setFieldsValue({
            fullName: staff.fullName,
            email: staff.email,
            phone: staff.phone,
            address: staff.address,
            department: staff.department,
            role: staff.role,
            branchName: staff.branchName,
            status: staff.status,
            emergencyContact: staff.emergencyContact,
            emergencyPhone: staff.emergencyPhone,
            bankAccount: staff.bankAccount,
            taxId: staff.taxId,
          });
          setStaffEditModalOpen(true);
        }}>
          Edit
        </Button>
      </div>
      <Descriptions column={1} bordered size="small" className="rounded overflow-hidden">
        <Descriptions.Item label="Full Name">{staff.fullName}</Descriptions.Item>
        <Descriptions.Item label="Email">{staff.email}</Descriptions.Item>
        <Descriptions.Item label="Phone">{staff.phone}</Descriptions.Item>
        <Descriptions.Item label="Address">{staff.address}</Descriptions.Item>
        <Descriptions.Item label="Branch">{staff.branchName}</Descriptions.Item>
        <Descriptions.Item label="Department">
          <Tag color="blue">{DEPARTMENTS.find((d) => d.value === staff.department)?.label || staff.department}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Role">{ROLES.find((r) => r.value === staff.role)?.label || staff.role}</Descriptions.Item>
        <Descriptions.Item label="Join Date">{formatDate(staff.joinDate)}</Descriptions.Item>
        <Descriptions.Item label="Status">
          <Tag color={staff.status === 'active' ? 'green' : 'orange'}>
            {staff.status === 'active' ? 'Active' : 'On Leave'}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Emergency Contact">{staff.emergencyContact} · {staff.emergencyPhone}</Descriptions.Item>
        <Descriptions.Item label="Bank Account">{staff.bankAccount}</Descriptions.Item>
        <Descriptions.Item label="Tax ID">{staff.taxId}</Descriptions.Item>
        <Descriptions.Item label="Documents">{staff.documents?.join(', ') || '—'}</Descriptions.Item>
      </Descriptions>
    </div>
  );

  const attendanceTab = (
    <div className="pt-2">
      <div className="mb-3 p-2 bg-slate-50 rounded text-sm text-gray-600">
        Base day: <strong>{getBaseHours()} hours</strong>. Remaining = {getBaseHours()}h − worked time.
      </div>
      <Table
        size="small"
        dataSource={attendanceRecords}
        rowKey="date"
        pagination={{ pageSize: 10 }}
        columns={[
          { title: 'Date', dataIndex: 'date', key: 'date', width: 120, render: (d) => formatDate(d) },
          {
            title: 'Login (Check In)',
            dataIndex: 'checkIn',
            key: 'checkIn',
            width: 120,
            render: (val, row) => (
              <Input
                type="time"
                value={val}
                style={{ width: 100 }}
                onChange={(e) => updateAttendanceRecord(row.date, 'checkIn', e.target.value)}
              />
            ),
          },
          {
            title: 'Logout (Check Out)',
            dataIndex: 'checkOut',
            key: 'checkOut',
            width: 120,
            render: (val, row) => (
              <Input
                type="time"
                value={val}
                style={{ width: 100 }}
                onChange={(e) => updateAttendanceRecord(row.date, 'checkOut', e.target.value)}
              />
            ),
          },
          { title: 'Hours', dataIndex: 'hours', key: 'hours', width: 70 },
          {
            title: `Remaining (${BASE_HOURS}h base)`,
            dataIndex: 'remaining',
            key: 'remaining',
            width: 120,
            render: (_, row) => (
              <Tag color={row.remainingMins > 0 ? 'orange' : 'green'}>{row.remaining}</Tag>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 90,
            render: (s) => <Tag color={s === 'present' ? 'green' : 'orange'}>{s === 'present' ? 'Present' : 'Leave'}</Tag>,
          },
          { title: 'Notes', dataIndex: 'notes', key: 'notes', ellipsis: true },
        ]}
      />
    </div>
  );

  const salaryTab = (
    <div className="pt-2">
      <div className="mb-4 p-3 bg-slate-50 rounded-lg flex justify-between items-center">
        <div>
          <Text type="secondary">Current salary</Text>
          <div className="text-xl font-semibold text-indigo-600">
            {formatCurrency(staff.salary, staff.currency)} <Text type="secondary" className="text-sm">/ month</Text>
          </div>
        </div>
        <Button type="primary" icon={<EditOutlined />} onClick={() => {
          salaryForm.setFieldsValue({ salary: staff.salary, currency: staff.currency || 'USD' });
          setSalaryEditModalOpen(true);
        }}>
          Edit Salary
        </Button>
      </div>
      <Table
        size="small"
        dataSource={salaryHistory}
        rowKey="month"
        pagination={false}
        columns={[
          { title: 'Month', dataIndex: 'month', key: 'month' },
          { title: 'Base', dataIndex: 'baseSalary', key: 'baseSalary', render: (v) => formatCurrency(v) },
          { title: 'Bonus', dataIndex: 'bonus', key: 'bonus', render: (v) => formatCurrency(v || 0) },
          { title: 'Deductions', dataIndex: 'deductions', key: 'deductions', render: (v) => `-${formatCurrency(v)}` },
          { title: 'Net', dataIndex: 'net', key: 'net', render: (v) => <Text strong>{formatCurrency(v)}</Text> },
          { title: 'Paid', dataIndex: 'paidDate', key: 'paidDate', render: formatDate },
          { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color="green">{s}</Tag> },
        ]}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <StaffBreadcrumb items={[{ title: <Link href={`/staff/${id}`}>{staff.fullName}</Link> }]} />

      <div className="flex flex-wrap items-center gap-4">
        <Button icon={<ArrowLeftOutlined />} onClick={() => router.push('/staff')}>Back</Button>
        <Space className="flex-1">
          <Avatar size="large" className="bg-indigo-100 text-indigo-600" icon={<UserOutlined />} />
          <div>
            <Typography.Title level={4} className="!mb-0">{staff.fullName}</Typography.Title>
            <Text type="secondary">{staff.id} · {DEPARTMENTS.find((d) => d.value === staff.department)?.label || staff.department}</Text>
          </div>
        </Space>
      </div>

      <Card className="shadow-sm border border-gray-100 rounded-lg">
        <Tabs
          defaultActiveKey="staff"
          items={[
            {
              key: 'staff',
              label: (
                <span className="flex items-center gap-2">
                  <FileTextOutlined /> Staff Data
                </span>
              ),
              children: staffTab,
            },
            {
              key: 'attendance',
              label: (
                <span className="flex items-center gap-2">
                  <CalendarOutlined /> Attendance
                </span>
              ),
              children: attendanceTab,
            },
            {
              key: 'salary',
              label: (
                <span className="flex items-center gap-2">
                  <DollarOutlined /> Salary
                </span>
              ),
              children: salaryTab,
            },
          ]}
        />
      </Card>

      <Modal
        title="Edit Staff Data"
        open={staffEditModalOpen}
        onCancel={() => setStaffEditModalOpen(false)}
        onOk={handleSaveStaff}
        okText="Save"
        width={520}
        destroyOnClose
      >
        <Form form={staffForm} layout="vertical" className="mt-2">
          <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Phone">
            <Input />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="department" label="Department" rules={[{ required: true }]}>
            <Select placeholder="Department">
              {DEPARTMENTS.map((d) => <Option key={d.value} value={d.value}>{d.label}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Select placeholder="Role">
              {ROLES.map((r) => <Option key={r.value} value={r.value}>{r.label}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="branchName" label="Branch">
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select>
              <Option value="active">Active</Option>
              <Option value="on_leave">On Leave</Option>
            </Select>
          </Form.Item>
          <Form.Item name="emergencyContact" label="Emergency Contact">
            <Input />
          </Form.Item>
          <Form.Item name="emergencyPhone" label="Emergency Phone">
            <Input />
          </Form.Item>
          <Form.Item name="bankAccount" label="Bank Account">
            <Input />
          </Form.Item>
          <Form.Item name="taxId" label="Tax ID">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Edit Salary"
        open={salaryEditModalOpen}
        onCancel={() => setSalaryEditModalOpen(false)}
        onOk={handleSaveSalary}
        okText="Save"
        destroyOnClose
      >
        <Form form={salaryForm} layout="vertical" className="mt-2">
          <Form.Item name="salary" label="Monthly Salary" rules={[{ required: true }]}>
            <InputNumber min={0} step={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="currency" label="Currency">
            <Select>
              <Option value="USD">USD</Option>
              <Option value="EUR">EUR</Option>
              <Option value="GBP">GBP</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
