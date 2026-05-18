// @ts-nocheck
"use client";
// @ts-nocheck

import { Table, Space, Switch, Form, InputNumber, Button } from "antd";
import { useEffect, useState } from "react";

export default function ProductCommissionTable({
                                                   commissionType,
                                                   defaultCommission,
                                                   onManualChange,
                                                   onResetManual,
                                                   manuallyChangedProducts,
                                                   products,
                                               }) {
    const form = Form.useFormInstance();
    const [allActiveState, setAllActiveState] = useState(false);

    const productCommissions = Form.useWatch("product_commissions", form) ||
        form.getFieldValue("product_commissions") || {};

    // مقداردهی اولیه خودکار برای محصولاتی که در product_commissions وجود ندارند
    useEffect(() => {
        // پیدا کردن محصولاتی که هنوز در product_commissions ثبت نشده‌اند
        const missingProducts = products.filter(p => productCommissions[p.id] === undefined);

        if (missingProducts.length > 0) {
            const initialValues = {};
            missingProducts.forEach(p => {
                initialValues[p.id] = {
                    active: false,
                    value: defaultCommission
                };
            });

            form.setFieldsValue({
                product_commissions: {
                    ...productCommissions,
                    ...initialValues
                }
            });
        }
    }, [products, productCommissions, form, defaultCommission]); // وابستگی‌ها: اگر products تغییر کند یا productCommissions خالی باشد

    // بروزرسانی state برای allActive
    useEffect(() => {
        setAllActiveState(products.length > 0 &&
            products.every(p => productCommissions?.[p.id]?.active === true)
        );
    }, [productCommissions, products]);

    const handleToggleAll = (checked) => {
        const updated = {};
        products.forEach(p => {
            updated[p.id] = {
                ...productCommissions?.[p.id],
                active: checked,
                value: productCommissions?.[p.id]?.value ?? defaultCommission
            };
        });

        form.setFieldsValue({
            product_commissions: {
                ...productCommissions,
                ...updated
            }
        });
    };

    const handleCommissionChange = (productId, value) => {
        if (onManualChange) onManualChange(productId);
    };

    const handleResetToDefault = (productId) => {
        if (onResetManual) onResetManual(productId);
    };

    const columns = [
        {
            title: "Product",
            dataIndex: "name",
            key: "name",
            width: 200
        },
        {
            title: (
                <Space>
                    <Switch size="small" checked={allActiveState} onChange={handleToggleAll} />
                    <span>Active</span>
                </Space>
            ),
            key: "active",
            width: 100,
            render: (_, record) => (
                <Form.Item
                    name={["product_commissions", String(record.id), "active"]}
                    valuePropName="checked"
                    style={{ marginBottom: 0 }}
                >
                    <Switch />
                </Form.Item>
            )
        },
        {
            title: `Commission (${commissionType === "percentage" ? "%" : "AFN"})`,
            key: "commission",
            render: (_, record) => {
                const isManuallyChanged = manuallyChangedProducts?.has(record.id);
                const active = productCommissions?.[record.id]?.active ?? false;

                return (
                    <Space.Compact block style={{ width: '100%' }}>
                        <Form.Item
                            name={["product_commissions", String(record.id), "value"]}
                            style={{ marginBottom: 0, width: '100%' }}
                        >
                            <InputNumber
                                disabled={!active}
                                min={0}
                                max={commissionType === "percentage" ? 100 : undefined}
                                style={{
                                    width: "100%",
                                    ...(isManuallyChanged ? { borderColor: '#1890ff', borderWidth: '2px' } : {})
                                }}
                                onChange={(value) => handleCommissionChange(record.id, value)}
                            />
                        </Form.Item>
                        <div className="px-3 flex items-center border-gray-300 border rounded-r-md">
                            {commissionType === "percentage" ? "%" : "AFN"}
                        </div>
                    </Space.Compact>
                );
            }
        },
        {
            title: "Status",
            align: "center",
            key: "status",
            width: 150,
            render: (_, record) => {
                const isManuallyChanged = manuallyChangedProducts?.has(record.id);
                const currentValue = productCommissions?.[record.id]?.value;
                const isDifferent = currentValue !== undefined && currentValue !== defaultCommission;

                return (
                    <Space>
                        {isManuallyChanged || isDifferent ? (
                            <>
                                <Button
                                    type="link"
                                    size="small"
                                    onClick={() => handleResetToDefault(record.id)}
                                    style={{ padding: 0 }}
                                >
                                    Reset
                                </Button>
                                <span style={{ color: '#1890ff', fontSize: '12px' }}>✏️</span>
                            </>
                        ) : (
                            <span style={{ color: '#52c41a', fontSize: '12px' }}>🔄 Auto</span>
                        )}
                    </Space>
                );
            }
        }
    ];

    const dataSource = products.map(product => ({
        ...product,
        key: product.id
    }));

    return (
        <Table
            rowKey="id"
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            style={{ marginTop: 16 }}
        />
    );
}