// @ts-nocheck
import { Row, Col, Form, InputNumber, Select } from "antd";

const { Option } = Select;

export default function BalanceStep() {
    return (
        <Row gutter={16}>
            <Col xs={24} md={12}>
                <Form.Item
                    label="Initial Balance"
                    name="initialBalance"
                    tooltip="Optional – previous balance"
                >
                    <InputNumber
                        style={{ width: "100%" }}
                        placeholder="e.g. 5000"
                    />
                </Form.Item>
            </Col>

            <Col xs={24} md={12}>
                <Form.Item label="Balance Type" name="balanceType">
                    <Select placeholder="Select type">
                        <Option value="debit">Debit</Option>
                        <Option value="credit">Credit</Option>
                    </Select>
                </Form.Item>
            </Col>
        </Row>
    );
}
