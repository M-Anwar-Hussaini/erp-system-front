// @ts-nocheck
import { Card, Row, Col, Form, InputNumber, Select } from "antd";

export default function InitialBalance() {
    const amount = Form.useWatch('initial_balance_amount', Form.useFormInstance());

    return (
        <Card title="Initial Balance">
            <Row gutter={16}>
                <Col span={12}>
                    <Form.Item name="initial_balance_amount" label="Amount">
                        <InputNumber style={{ width: "100%" }} min={0} />
                    </Form.Item>
                </Col>

                <Col span={12}>
                    <Form.Item
                        name="initial_balance_type"
                        label="Type"
                        rules={[
                            {
                                required: amount > 0,
                                message: "Type is required when amount is set"
                            }
                        ]}
                    >
                        <Select
                            options={[
                                { label: "Debit", value: "debit" },
                                { label: "Credit", value: "credit" },
                            ]}
                        />
                    </Form.Item>
                </Col>
            </Row>
        </Card>
    );
}