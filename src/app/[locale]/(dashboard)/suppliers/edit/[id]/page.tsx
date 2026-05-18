// @ts-nocheck
"use client";
// @ts-nocheck

import {Form, Button, Divider, Space} from "antd";
import {useEffect} from "react";
import PersonalInfo from "@/app/[locale]/(dashboard)/suppliers/components/PersonalInfo";
import BalanceField from "@/app/[locale]/(dashboard)/suppliers/components/BalanceField";

const mockCustomer = {
    uid: "demo-123",
    firstName: "Ahmad",
    lastName: "Rahimi",
    phone: "0700000000",
    balance: 1500,
};

export default function EditCustomerForm() {
    const [form] = Form.useForm();

    useEffect(() => {
        form.setFieldsValue({
            customer: mockCustomer,
        });
    }, [form]);

    const handleSubmit = (values) => {
        console.log("Edited customer (mock):", values.customer);
    };

    return (
        <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            style={{}}
        >
            <Divider titlePlacement="left">Personal Information</Divider>

            <PersonalInfo field={{name: ["customer"]}} />

            <Divider titlePlacement={"left"}>Initial Balance</Divider>

            <BalanceField field={{name: ["customer"]}} />

            <Space style={{marginTop: 24}}>
                <Button type="primary" htmlType="submit">
                    Save Changes
                </Button>
            </Space>
        </Form>
    );
}
