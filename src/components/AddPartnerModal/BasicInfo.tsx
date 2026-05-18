// @ts-nocheck
import { Card, Row, Col, Form, Input, Select } from "antd";

export default function BasicInfo() {
    return (
        <Card title="Basic Information" className="w-full" variant="bordered">
            <Row gutter={16} className="w-full">
                <Col span={12}>
                    <Form.Item
                        name="first_name"
                        label="First Name"
                        rules={[{ required: true, message: "First name is required" }]}
                        className="w-full"
                    >
                        <Input className="w-full" />
                    </Form.Item>
                </Col>

                <Col span={12}>
                    <Form.Item
                        name="last_name"
                        label="Last Name"
                        rules={[{ required: true, message: "Last name is required" }]}
                        className="w-full"
                    >
                        <Input className="w-full" />
                    </Form.Item>
                </Col>

                <Col span={12}>
                    <Form.Item
                        name="phone"
                        label="Phone"
                        rules={[{ required: true, message: "Phone is required" }]}
                        className="w-full"
                    >
                        <Input className="w-full" />
                    </Form.Item>
                </Col>

                <Col span={12}>
                    <Form.Item
                        name="currency"
                        label="Currency"
                        rules={[{ required: true, message: "Select currency" }]}
                        className="w-full"
                    >
                        <Select
                            className="w-full"
                            placeholder="Select Currency"
                            options={[
                                { label: "AFN", value: "AFN" },
                                { label: "USD", value: "USD" },
                                { label: "EUR", value: "EUR" },
                            ]}
                        />
                    </Form.Item>
                </Col>

                <Col span={12}>
                    <Form.Item
                        name="province"
                        label="Province"
                        rules={[{ required: true, message: "Select province" }]}
                        className="w-full"
                    >
                        <Select
                            className="w-full"
                            placeholder="Select Province"
                            options={[
                                { label: "Kabul", value: "kabul" },
                                { label: "Herat", value: "herat" },
                                { label: "Balkh", value: "balkh" },
                            ]}
                        />
                    </Form.Item>
                </Col>

                <Col span={12}>
                    <Form.Item name="district" label="District" className="w-full">
                        <Input className="w-full" />
                    </Form.Item>
                </Col>

                <Col span={24}>
                    <Form.Item name="address" label="Address" className="w-full">
                        <Input.TextArea rows={3} className="w-full" />
                    </Form.Item>
                </Col>
            </Row>
        </Card>
    );
}