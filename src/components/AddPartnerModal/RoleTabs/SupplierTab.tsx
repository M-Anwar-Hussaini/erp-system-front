// @ts-nocheck
import { Row, Col, Form } from "antd";
import GroupSelect from "@/components/AddPartnerModal/RoleTabs/GroupSelect";

export default function SupplierTab() {
    return (
        <Row gutter={16}>
            <Col span={12}>
                <Form.Item name="supplier_group" label="Supplier Group" rules={[{ required: false }]}>
                    <GroupSelect placeholder="Select Supplier Group" />
                </Form.Item>
            </Col>
        </Row>
    );
}