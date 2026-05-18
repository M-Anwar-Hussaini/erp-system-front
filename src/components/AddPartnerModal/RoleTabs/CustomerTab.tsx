// @ts-nocheck
import { Row, Col, Form } from "antd";
import GroupSelect from "@/components/AddPartnerModal/RoleTabs/GroupSelect";

export default function CustomerTab() {
    return (
        <Row gutter={16}>
            <Col span={12}>
                <Form.Item name="customer_group" label="Customer Group" rules={[{ required: false }]}>
                    <GroupSelect placeholder="Select Customer Group" />
                </Form.Item>
            </Col>
        </Row>
    );
}