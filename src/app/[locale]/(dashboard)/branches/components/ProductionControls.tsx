// @ts-nocheck
'use client';
// @ts-nocheck

import { useState } from 'react';
import { Card, Table, Button, Calendar, Modal, Form, InputNumber, Select, Row, Col, message } from 'antd';
import { CalendarOutlined, ScheduleOutlined, ToolOutlined } from '@ant-design/icons';

const { Option } = Select;

const MOCK_SCHEDULE = [
  { id: 1, line: 'Line 1', shift: 'Morning', target: 100 },
  { id: 2, line: 'Line 2', shift: 'Morning', target: 80 },
  { id: 3, line: 'Line 1', shift: 'Evening', target: 90 },
];

const LINES = ['Line 1', 'Line 2', 'Line 3'];
const SHIFTS = ['Morning', 'Evening', 'Night'];

export default function ProductionControls() {
  const [schedule, setSchedule] = useState(MOCK_SCHEDULE);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const onAssignTarget = (values) => {
    const newRow = {
      id: Date.now(),
      line: values.line,
      shift: values.shift,
      target: values.target,
    };
    setSchedule((prev) => [...prev.filter((r) => !(r.line === values.line && r.shift === values.shift)), newRow]);
    form.resetFields();
    setModalOpen(false);
    message.success('Production target assigned.');
  };

  return (
    <div className="space-y-4">
      <Card size="small" title="Schedule / Shift plan">
        <Table
          size="small"
          dataSource={schedule}
          rowKey="id"
          columns={[
            { title: 'Line', dataIndex: 'line', key: 'line' },
            { title: 'Shift', dataIndex: 'shift', key: 'shift' },
            { title: 'Target', dataIndex: 'target', key: 'target', render: (v) => `${v} units` },
          ]}
          pagination={false}
        />
        <Button type="primary" size="small" icon={<ScheduleOutlined />} className="mt-2" onClick={() => setModalOpen(true)}>
          Assign production targets
        </Button>
      </Card>

      <Modal
        title="Assign production target"
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onAssignTarget}>
          <Form.Item name="line" label="Line" rules={[{ required: true }]}>
            <Select placeholder="Select line">
              {LINES.map((l) => (
                <Option key={l} value={l}>{l}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="shift" label="Shift" rules={[{ required: true }]}>
            <Select placeholder="Select shift">
              {SHIFTS.map((s) => (
                <Option key={s} value={s}>{s}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="target" label="Target (units)" rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: '100%' }} placeholder="Target units" />
          </Form.Item>
          <Row gutter={8} justify="end">
            <Col><Button onClick={() => setModalOpen(false)}>Cancel</Button></Col>
            <Col><Button type="primary" htmlType="submit" icon={<ScheduleOutlined />}>Assign</Button></Col>
          </Row>
        </Form>
      </Modal>

      <Card size="small" title="Downtime logging">
        <p className="text-gray-500 text-sm">Log downtime with reason (placeholder).</p>
      </Card>
      <Card size="small" title="Maintenance planning">
        <p className="text-gray-500 text-sm mb-2">Calendar + tickets (placeholder).</p>
        <Calendar fullscreen={false} />
      </Card>
    </div>
  );
}
