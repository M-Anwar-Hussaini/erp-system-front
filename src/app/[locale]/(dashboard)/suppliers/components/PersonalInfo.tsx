// @ts-nocheck
import {Row, Col, Form, Input, Select, Divider, Button} from "antd";
import {PlusOutlined} from "@ant-design/icons";

export default function PersonalInfo({ field }) {
    return (
        <Row gutter={16}>
            <Col xs={24} md={12} lg={6}>
                <Form.Item
                    label="First Name"
                    name={[field.name, "firstName"]}
                    fieldKey={[field.fieldKey, "firstName"]}
                    rules={[{ required: true }]}
                >
                    <Input />
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={6}>
                <Form.Item
                    label="Last Name"
                    name={[field.name, "lastName"]}
                    fieldKey={[field.fieldKey, "lastName"]}
                    rules={[{ required: true }]}
                >
                    <Input />
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={6}>
                <Form.Item
                    label="Phone"
                    name={[field.name, "phone"]}
                    fieldKey={[field.fieldKey, "phone"]}
                    rules={[
                        { required: true },
                        { pattern: /^[0-9]{10,15}$/, message: "Invalid phone number" },
                    ]}
                >
                    <Input />
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={6}>
                <Form.Item
                    label="Customer Group"
                    name={[field.name, "customerGroup"]}
                    fieldKey={[field.fieldKey, "customerGroup"]}
                    rules={[{ required: true }]}
                >
                    <Select
                        placeholder="Customer group"
                        popupRender={menu => (
                            <>
                                {menu}
                                <Divider style={{ margin: "8px 0" }} />
                                <div className={"flex gap-2 p-2"}>
                                    <Input placeholder="Add new group" style={{ width: "100%" }} />
                                    <Button type="primary" icon={<PlusOutlined />}>
                                        Add
                                    </Button>
                                </div>
                            </>
                        )}
                    >
                        <Select.Option value="retail">Retail</Select.Option>
                        <Select.Option value="wholesale">Wholesale</Select.Option>
                        <Select.Option value="vip">VIP</Select.Option>
                    </Select>
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={6}>
                <Form.Item
                    label="Currency"
                    name={[field.name, "currency"]}
                    fieldKey={[field.fieldKey, "currency"]}
                    rules={[{ required: true }]}
                >
                    <Select placeholder="Currency" showSearch={true}>
                        <Select.Option value="afn">AFN</Select.Option>
                        <Select.Option value="usd">USD</Select.Option>
                    </Select>
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={6}>
                <Form.Item
                    label="Province"
                    name={[field.name, "province"]}
                    fieldKey={[field.fieldKey, "province"]}
                    rules={[{ required: true }]}
                >
                    <Select placeholder="Province" showSearch={true}>
                        <Select.Option value="kabul">Kabul</Select.Option>
                        <Select.Option value="balkh">Balkh</Select.Option>
                        <Select.Option value="herat">Herat</Select.Option>
                        <Select.Option value="sarepul">Sar-e Pul</Select.Option>
                    </Select>
                </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={6}>
                <Form.Item
                    label="District"
                    name={[field.name, "district"]}
                    fieldKey={[field.fieldKey, "district"]}
                    rules={[{ required: true }]}
                >
                    <Select placeholder="Province" showSearch={true}>
                        <Select.Option value="balkhab">Balkhab</Select.Option>
                        <Select.Option value="sancharak">Sancharak</Select.Option>
                        <Select.Option value="kohestanat">Kohestanat</Select.Option>
                    </Select>
                </Form.Item>
            </Col>



            <Col xs={24}>
                <Form.Item
                    label="Address"
                    name={[field.name, "address"]}
                    fieldKey={[field.fieldKey, "address"]}
                >
                    <Input.TextArea rows={2} />
                </Form.Item>
            </Col>


        </Row>

    );
}
