// @ts-nocheck
import { Row, Col, Form, Input, Select } from "antd";

const { Option } = Select;

export default function PersonalInfoStep() {
    return (
        <Row gutter={16}>
            <Col xs={24} md={12} lg={8}>
                <Form.Item
                    label="First Name"
                    name="firstName"
                    rules={[{ required: true, message: "First name is required" }]}
                >
                    <Input />
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
                <Form.Item
                    label="Last Name"
                    name="lastName"
                    rules={[{ required: true, message: "Last name is required" }]}
                >
                    <Input />
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
                <Form.Item
                    label="Phone Number"
                    name="phone"
                    rules={[
                        { required: true, message: "Phone number is required" },
                        { pattern: /^[0-9]{10,15}$/, message: "Invalid phone number" }
                    ]}
                >
                    <Input />
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
                <Form.Item
                    label="Province"
                    name="province"
                    rules={[{ required: true }]}
                >
                    <Select placeholder="Select province">
                        <Option value="kabul">Kabul</Option>
                        <Option value="balkh">Balkh</Option>
                        <Option value="herat">Herat</Option>
                    </Select>
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
                <Form.Item
                    label="District"
                    name="district"
                    rules={[{ required: true }]}
                >
                    <Select placeholder="Select district">
                        <Option value="center">Center</Option>
                        <Option value="north">North</Option>
                    </Select>
                </Form.Item>
            </Col>

            <Col xs={24} md={24} lg={16}>
                <Form.Item label="Address" name="address">
                    <Input.TextArea rows={2} />
                </Form.Item>
            </Col>
        </Row>
    );
}