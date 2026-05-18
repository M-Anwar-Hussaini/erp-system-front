// @ts-nocheck
import { Row, Col, Form, Select, Space, InputNumber, Switch } from "antd";
import { useState, useEffect, useCallback } from "react";
import ProductCommissionTable from "./ProductCommissionTable";

export default function CommissionAgentTab() {
    const form = Form.useFormInstance();
    const type = Form.useWatch("commission_type", form) || "percentage";
    const perProduct = Form.useWatch("commission_per_product", form);
    const defaultCommission = Form.useWatch("commission_value", form);

    // State برای نگهداری محصولاتی که دستی تغییر کرده‌اند
    const [manuallyChangedProducts, setManuallyChangedProducts] = useState(new Set());

    const products = [
        { id: 1, name: "Product A" },
        { id: 11, name: "Product B" },
        { id: 3, name: "Product d" },
        { id: 40, name: "Product e" },
        { id: 42, name: "Product f" },
        { id: 44, name: "Product g" },
        { id: 45, name: "Product Cdsdf" },
        { id: 46, name: "Product Cs" },
    ];

    // مقداردهی اولیه product_commissions
    useEffect(() => {
        const currentProductCommissions = form.getFieldValue("product_commissions");

        // اگر product_commissions وجود ندارد یا خالی است، مقداردهی اولیه کن
        if (!currentProductCommissions || Object.keys(currentProductCommissions).length === 0) {
            const initialCommissions = {};
            products.forEach(product => {
                initialCommissions[product.id] = {
                    value: defaultCommission || 0,
                    active: false
                };
            });

            form.setFieldsValue({
                product_commissions: initialCommissions
            });
        }
    }, [form, products, defaultCommission]); // فقط یک بار اجرا شود

    // تابع برای به‌روزرسانی محصولات با مقدار پیشفرض
    const updateProductsWithDefault = useCallback(() => {
        if (!perProduct || defaultCommission === undefined || defaultCommission === null) return;

        const currentProductCommissions = form.getFieldValue("product_commissions") || {};

        // ساخت یک آبجکت جدید برای تمام محصولات
        const updatedCommissions = { ...currentProductCommissions };
        let hasChanges = false;

        products.forEach(product => {
            // اگر محصول وجود ندارد، ایجاد کن
            if (!updatedCommissions[product.id]) {
                updatedCommissions[product.id] = {
                    value: defaultCommission,
                    active: false
                };
                hasChanges = true;
                return;
            }

            // اگر محصول دستی تغییر نکرده باشد، مقدار آن را با پیشفرض به‌روزرسانی کن
            if (!manuallyChangedProducts.has(product.id)) {
                if (updatedCommissions[product.id].value !== defaultCommission) {
                    updatedCommissions[product.id].value = defaultCommission;
                    hasChanges = true;
                }
            }
        });

        if (hasChanges) {
            form.setFieldsValue({
                product_commissions: updatedCommissions
            });
        }

    }, [defaultCommission, perProduct, form, manuallyChangedProducts, products]);

    // اثر برای به‌روزرسانی وقتی defaultCommission یا perProduct تغییر کند
    useEffect(() => {
        updateProductsWithDefault();
    }, [defaultCommission, perProduct, updateProductsWithDefault]);

    // اثر برای ریست کردن state وقتی perProduct false می‌شود
    useEffect(() => {
        if (!perProduct) {
            setManuallyChangedProducts(new Set());

            form.setFieldsValue({
                product_commissions: {}
            });
        }
    }, [perProduct, form]);

    // تابع برای ثبت تغییرات دستی
    const handleManualChange = (productId) => {
        setManuallyChangedProducts(prev => new Set([...prev, productId]));
    };

    // تابع برای ریست کردن تغییرات دستی
    const handleResetManual = (productId) => {
        setManuallyChangedProducts(prev => {
            const newSet = new Set(prev);
            newSet.delete(productId);
            return newSet;
        });

        // بعد از ریست، مقدار محصول را با پیشفرض به‌روزرسانی کن
        const currentProductCommissions = form.getFieldValue("product_commissions") || {};
        form.setFieldsValue({
            product_commissions: {
                ...currentProductCommissions,
                [productId]: {
                    ...currentProductCommissions[productId],
                    value: defaultCommission
                }
            }
        });
    };

    return (
        <>
            <Row gutter={16}>
                <Col span={12}>
                    <Form.Item
                        name="commission_type"
                        label="Commission Type"
                        initialValue="percentage"
                        rules={[{ required: true, message: "Please select commission type" }]}
                    >
                        <Select
                            options={[
                                { label: "Percentage (%)", value: "percentage" },
                                { label: "Fixed Amount", value: "fixed" },
                            ]}
                        />
                    </Form.Item>
                </Col>

                <Col span={12}>
                    <Form.Item
                        name="commission_value"
                        label={`Default Commission (${type === "percentage" ? "%" : "AFN"})`}
                        rules={[
                            { required: true, message: "Please enter default commission" },
                            {
                                type: 'number',
                                min: 0,
                                message: "Commission must be greater than or equal to 0",
                                transform: (value) => {
                                    if (value === null || value === undefined) return 0;
                                    return value;
                                }
                            },
                            ...(type === "percentage" ? [{
                                validator: (_, value) => {
                                    const numValue = value === null || value === undefined ? 0 : value;
                                    if (numValue <= 100) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error("Percentage cannot exceed 100"));
                                }
                            }] : [])
                        ]}
                        initialValue={0}
                        normalize={(value) => {
                            if (value === null || value === undefined) return 0;
                            return value;
                        }}
                        getValueProps={(value) => {
                            return {
                                value: value === null || value === undefined ? 0 : value
                            };
                        }}
                    >
                        <Space.Compact block>
                            <InputNumber
                                id="commission_value"
                                min={0}
                                max={type === "percentage" ? 100 : undefined}
                                style={{ width: "100%" }}
                                placeholder={`Enter ${type === "percentage" ? "percentage" : "amount"}`}
                                onChange={(value) => {
                                    const newValue = value === null || value === undefined ? 0 : value;
                                    form.setFieldValue("commission_value", newValue);
                                }}
                                onBlur={(e) => {
                                    const currentValue = form.getFieldValue("commission_value");
                                    if (currentValue === null || currentValue === undefined) {
                                        form.setFieldValue("commission_value", 0);
                                    }
                                }}
                            />
                            <div className="px-3 flex items-center border-gray-300 border rounded-r-md bg-gray-50">
                                {type === "percentage" ? "%" : "AFN"}
                            </div>
                        </Space.Compact>
                    </Form.Item>
                </Col>
            </Row>

            <Form.Item
                name="commission_per_product"
                label="Define commission per product?"
                valuePropName="checked"
                initialValue={false}
            >
                <Switch />
            </Form.Item>

            {perProduct && (
                <ProductCommissionTable
                    commissionType={type}
                    defaultCommission={defaultCommission}
                    onManualChange={handleManualChange}
                    onResetManual={handleResetManual}
                    manuallyChangedProducts={manuallyChangedProducts}
                    products={products} // ارسال products به عنوان props
                />
            )}
        </>
    );
}