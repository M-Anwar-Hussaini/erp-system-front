// @ts-nocheck
import { Row, Col, Form, InputNumber, Select } from "antd";

const { Option } = Select;

export default function BalanceField({ field }) {
    return (
        <Row gutter={16}>
            <Col xs={24} md={12}>
                <Form.Item
                    label="Initial Balance"
                    name={[field.name, "initialBalance"]}
                    fieldKey={[field.fieldKey, "initialBalance"]}
                >
                    <InputNumber style={{ width: "100%" }} placeholder="e.g. 5000" />
                </Form.Item>
            </Col>
            <Col xs={24} md={12}>
                <Form.Item
                    label="Balance Type"
                    name={[field.name, "balanceType"]}
                    fieldKey={[field.fieldKey, "balanceType"]}
                >
                    <Select placeholder="Select type">
                        <Option value="debit">Debit</Option>
                        <Option value="credit">Credit</Option>
                    </Select>
                </Form.Item>
            </Col>
        </Row>
    );
}
