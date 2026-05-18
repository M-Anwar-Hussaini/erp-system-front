// @ts-nocheck
import { Card, Form, Checkbox, Tabs } from "antd";
import RoleTabs from "./RoleTabs";

export default function RolesAndDetails() {
    const roles = Form.useWatch("roles", Form.useFormInstance());

    return (
        <Card>
            <Form.Item
                style={{ marginTop: -10 }}
                name="roles"
                rules={[{ required: true, message: "Select at least one role" }]}
            >
                <Checkbox.Group>
                    <Checkbox value="customer">Customer</Checkbox>
                    <Checkbox value="supplier">Supplier</Checkbox>
                    <Checkbox value="employee">Employee</Checkbox>
                    <Checkbox value="commission_agent">Commission Agent</Checkbox>
                </Checkbox.Group>
            </Form.Item>

            {roles?.length > 0 && (
                <Tabs style={{ marginTop: 24 }} items={RoleTabs(roles)} />
            )}
        </Card>
    );
}