// @ts-nocheck
import { Row, Col, Form, InputNumber, Input, DatePicker } from "antd";

export default function EmployeeTab() {
    return (
        <Row gutter={16}>
            <Col span={12}>
                <Form.Item name="employee_salary" label="Salary" rules={[{ required: true }]}>
                    <InputNumber style={{ width: "100%" }} min={0} />
                </Form.Item>
            </Col>

            <Col span={12}>
                <Form.Item name="employee_position" label="Position" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>
            </Col>

            <Col span={12}>
                <Form.Item name="employee_join_date" label="Join Date" rules={[{ required: true }]}>
                    <DatePicker className="w-full" />
                </Form.Item>
            </Col>

            <Col span={12}>
                <Form.Item name="employee_contract_end" label="Contract End Date">
                    <DatePicker className="w-full" />
                </Form.Item>
            </Col>
        </Row>
    );
}