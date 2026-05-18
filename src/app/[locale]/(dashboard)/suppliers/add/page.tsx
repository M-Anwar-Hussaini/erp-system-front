// @ts-nocheck
"use client";
// @ts-nocheck

import { Form, Button, Collapse, Space, Popconfirm, Divider } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useEffect, useState, useRef } from "react";
import PersonalInfo from "@/app/[locale]/(dashboard)/suppliers/components/PersonalInfo";
import BalanceField from "@/app/[locale]/(dashboard)/suppliers/components/BalanceField";

const STORAGE_KEY = "SuppliersFormData";

export default function AddSupplierForm() {
    const [supplierForm] = Form.useForm();
    const [activeKeys, setActiveKeys] = useState([]);
    const saveTimeout = useRef(null);

    // ---------- Load Draft ----------
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [{ uid: crypto.randomUUID() }];

        supplierForm.setFieldsValue({ suppliers: parsed });

        if (parsed.length) {
            setActiveKeys([parsed.length - 1]);
        }
    }, [supplierForm]);

    // ---------- Debounced Save ----------
    const handleValuesChange = (_, allValues) => {
        if (!allValues.suppliers) return;

        if (saveTimeout.current) {
            clearTimeout(saveTimeout.current);
        }

        saveTimeout.current = setTimeout(() => {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(allValues.suppliers)
            );
        }, 1000);
    };

    // ---------- Submit ----------
    const handleSubmit = (values) => {
        console.log("Final Submit:", values);
        localStorage.removeItem(STORAGE_KEY);
    };

    return (
        <div className="flex justify-center">
            <Form
                form={supplierForm}
                layout="vertical"
                onValuesChange={handleValuesChange}
                onFinish={handleSubmit}
            >
                <Form.List name="suppliers">
                    {(fields, { add, remove }) => (
                        <>
                            <Collapse
                                activeKey={activeKeys}
                                onChange={(keys) => setActiveKeys(keys)}
                                items={fields.map((field, index) => ({
                                    key: field.name,
                                    label: (
                                        <Form.Item
                                            noStyle
                                            shouldUpdate={(prev, cur) =>
                                                prev.suppliers?.[index]?.firstName !== cur.suppliers?.[index]?.firstName ||
                                                prev.suppliers?.[index]?.lastName !== cur.suppliers?.[index]?.lastName
                                            }
                                        >
                                            {({ getFieldValue }) => {
                                                const firstName = getFieldValue(["suppliers", index, "firstName"]);
                                                const lastName = getFieldValue(["suppliers", index, "lastName"]);

                                                const full = [firstName, lastName].filter(Boolean).join(" ");

                                                return full || `Supplier ${index + 1}`;
                                            }}
                                        </Form.Item>
                                    ),
                                    extra:
                                        fields.length > 1 ? (
                                            <Popconfirm
                                                title="Delete this supplier?"
                                                onConfirm={(e) => {
                                                    e.stopPropagation();
                                                    remove(field.name);
                                                    setActiveKeys((prev) =>
                                                        prev.filter((k) => k !== field.name)
                                                    );
                                                }}
                                                onCancel={(e) => e.stopPropagation()}
                                            >
                                                <DeleteOutlined
                                                    style={{ color: "red" }}
                                                    onClick={(e) => e.stopPropagation()}
                                                />
                                            </Popconfirm>
                                        ) : null,
                                    children: (
                                        <>
                                            <PersonalInfo field={field} />
                                            <Divider />
                                            <BalanceField field={field} />
                                        </>
                                    ),
                                }))}
                            />

                            <Space
                                style={{
                                    marginTop: 16,
                                    display: "flex",
                                    justifyContent: "space-between",
                                    width: "100%",
                                }}
                            >
                                <div className="flex gap-3">
                                    <Button
                                        icon={<PlusOutlined />}
                                        onClick={() => {
                                            add({ uid: crypto.randomUUID() });
                                            const current =
                                                supplierForm.getFieldValue("suppliers") || [];
                                            setActiveKeys([current.length - 1]);
                                        }}
                                    >
                                        Add Supplier
                                    </Button>

                                    <Popconfirm
                                        title="Reset all suppliers?"
                                        okText="Yes"
                                        cancelText="No"
                                        onConfirm={() => {
                                            const fresh = [{ uid: crypto.randomUUID() }];
                                            supplierForm.setFieldsValue({ suppliers: fresh });
                                            localStorage.setItem(
                                                STORAGE_KEY,
                                                JSON.stringify(fresh)
                                            );
                                            setActiveKeys([0]);
                                        }}
                                    >
                                        <Button danger>Reset All</Button>
                                    </Popconfirm>
                                </div>

                                <Button
                                    type="primary"
                                    htmlType="submit"
                                >
                                    Submit
                                </Button>
                            </Space>
                        </>
                    )}
                </Form.List>
            </Form>
        </div>
    );
}