// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useState, useEffect } from "react";
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Button,
  Card,
  message,
  Select,
  Steps,
  Table,
  Alert,
  Spin,
  Popover,
} from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

const { Option } = Select;

const fieldInfo = {
  name: "نام محصول را وارد کنید",
  unitPrice: "قیمت واحد محصول را وارد کنید",
  physicalQty: "موجودی فیزیکی محصول را وارد کنید",
  category: "دسته‌بندی محصول را انتخاب کنید",
  description: "توضیحات محصول را وارد کنید",
};

const popoverText = {
  name: "نام اصلی محصول",
  unitPrice: "قیمت فروش واحد محصول",
  physicalQty: "مقدار موجود در انبار",
  category: "طبقه‌بندی محصول برای گزارش‌گیری",
  description: "جزئیات اضافی محصول",
};

export default function Edit({ product, onUpdate, open, onClose }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Step wizard
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [{ title: "اطلاعات" }, { title: "بازبینی" }];

  // Form values for review
  const [formValues, setFormValues] = useState({});

  useEffect(() => {
    if (product) {
      form.setFieldsValue({
        name: product.name || "",
        unitPrice: product.unitPrice || 0,
        physicalQty: product.physicalQty || 0,
        category: product.category || "",
        description: product.description || "",
      });
    }
  }, [product, form]);

  const reviewData = [
    {
      key: "name",
      title: "نام محصول",
      value: formValues.name || product?.name || "",
    },
    {
      key: "unitPrice",
      title: "قیمت واحد (AFN)",
      value: formValues.unitPrice || product?.unitPrice || 0,
    },
    {
      key: "physicalQty",
      title: "موجودی فیزیکی",
      value: formValues.physicalQty || product?.physicalQty || 0,
    },
    {
      key: "category",
      title: "دسته‌بندی",
      value: formValues.category || product?.category || "",
    },
    {
      key: "description",
      title: "توضیحات",
      value: formValues.description || product?.description || "",
    },
  ];

  // Handle form submit: validate and go to review step
  const handleNextStep = async (values) => {
    setFormValues(values);
    setCurrentStep(1);
  };

  // Handle final submit: send updated fields to backend and update parent
  const handleFinish = async () => {
    setLoading(true);
    setError(null);
    try {
      // Here you would call your API to update the product
      // For now, we'll just simulate an update
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate API call

      if (onUpdate) {
        onUpdate(formValues);
      }

      message.success("محصول با موفقیت بروزرسانی شد");
      setCurrentStep(0);
      setFormValues({});
      onClose();
    } catch (error) {
      setError("خطا در بروزرسانی محصول");
      message.error("خطا در بروزرسانی محصول");
    } finally {
      setLoading(false);
    }
  };

  // Handle print
  const handlePrint = () => {
    // Create a new window for printing
    const printWindow = window.open("", "_blank");
    const printContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <title>گزارش ویرایش محصول</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            direction: rtl;
            margin: 20px;
            background: white;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #1890ff;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #1890ff;
            margin: 0;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          .info-section {
            margin-bottom: 30px;
          }
          .info-section h2 {
            color: #1890ff;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
            margin-bottom: 15px;
            font-size: 18px;
          }
          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
          }
          .info-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 12px;
            border: 1px solid #e8e8e8;
            border-radius: 4px;
            background: #fafafa;
          }
          .info-label {
            font-weight: bold;
            color: #333;
          }
          .info-value {
            color: #1890ff;
            font-weight: 500;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            color: #666;
            font-size: 12px;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
          .signature-section {
            display: flex;
            justify-content: space-between;
            margin-top: 50px;
          }
          .signature-box {
            width: 200px;
            text-align: center;
            border-top: 1px solid #333;
            padding-top: 10px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>گزارش ویرایش محصول</h1>
          <p>تاریخ گزارش: ${new Date().toLocaleDateString("fa-IR")}</p>
          <p>کد محصول: ${product?.id || "N/A"}</p>
        </div>

        <div class="info-section">
          <h2>اطلاعات ویرایش شده</h2>
          <div class="info-grid">
            ${reviewData
              .map(
                (item) => `
              <div class="info-item">
                <span class="info-label">${item.title}:</span>
                <span class="info-value">${item.value}</span>
              </div>
            `,
              )
              .join("")}
          </div>
        </div>

        <div class="info-section">
          <h2>نکات حسابداری (ACCA)</h2>
          <p style="background: #f0f8ff; padding: 15px; border-radius: 4px; border-left: 4px solid #1890ff;">
            اطلاعات دقیق محصول برای مدیریت موجودی و گزارش‌گیری ضروری است.
          </p>
        </div>

        <div class="signature-section">
          <div class="signature-box">
            <p>امضای مدیر</p>
          </div>
          <div class="signature-box">
            <p>امضای انباردار</p>
          </div>
          <div class="signature-box">
            <p>امضای حسابدار</p>
          </div>
        </div>

        <div class="footer">
          <p>این گزارش توسط سیستم مدیریت ERP تولید شده است.</p>
          <p>تاریخ و زمان تولید: ${new Date().toLocaleString("fa-IR")}</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();

    // Wait for content to load then print
    printWindow.onload = function () {
      printWindow.print();
      printWindow.close();
    };
  };

  if (!product) {
    return null;
  }

  return (
    <Modal
      title={<span className="font-bold">ویرایش محصول</span>}
      open={open}
      onCancel={() => {
        setCurrentStep(0);
        setFormValues({});
        onClose();
      }}
      footer={null}
      centered
      destroyOnClose
    >
      <Spin spinning={loading}>
        <Steps
          current={currentStep}
          items={steps}
          size="small"
          className="mb-6"
        />

        {currentStep === 0 ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleNextStep}
            autoComplete="off"
            className="space-y-2"
          >
            <Form.Item
              label={
                <span>
                  نام محصول
                  <Popover content={popoverText.name}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="name"
              rules={[{ required: true, message: fieldInfo.name }]}
            >
              <Input placeholder="نام محصول را وارد کنید" />
            </Form.Item>

            <Form.Item
              label={
                <span>
                  قیمت واحد (AFN)
                  <Popover content={popoverText.unitPrice}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="unitPrice"
              rules={[{ required: true, message: fieldInfo.unitPrice }]}
            >
              <InputNumber
                min={0}
                step={0.01}
                placeholder="قیمت واحد"
                style={{ width: "100%" }}
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
              />
            </Form.Item>

            <Form.Item
              label={
                <span>
                  موجودی فیزیکی
                  <Popover content={popoverText.physicalQty}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="physicalQty"
              rules={[{ required: true, message: fieldInfo.physicalQty }]}
            >
              <InputNumber
                min={0}
                placeholder="موجودی فیزیکی"
                style={{ width: "100%" }}
              />
            </Form.Item>

            <Form.Item
              label={
                <span>
                  دسته‌بندی
                  <Popover content={popoverText.category}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="category"
            >
              <Select placeholder="دسته‌بندی را انتخاب کنید">
                <Option value="electronics">الکترونیک</Option>
                <Option value="clothing">پوشاک</Option>
                <Option value="food">غذا</Option>
                <Option value="other">سایر</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label={
                <span>
                  توضیحات
                  <Popover content={popoverText.description}>
                    <InfoCircleOutlined className="mx-1 text-blue-400" />
                  </Popover>
                </span>
              }
              name="description"
            >
              <Input.TextArea rows={4} placeholder="توضیحات محصول" />
            </Form.Item>

            {error && <div className="text-xs text-red-500 mb-2">{error}</div>}

            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                مرحله بعد
              </Button>
            </Form.Item>
          </Form>
        ) : (
          <div className="space-y-4 flex flex-col gap-4 mt-5">
            <Card title="بازبینی اطلاعات" size="small" type="inner">
              <Table
                columns={[
                  {
                    title: "فیلد",
                    dataIndex: "title",
                    key: "title",
                    render: (text) => <strong>{text}</strong>,
                    width: "40%",
                  },
                  {
                    title: "مقدار",
                    dataIndex: "value",
                    key: "value",
                    width: "60%",
                  },
                ]}
                dataSource={reviewData}
                pagination={false}
                showHeader={false}
                size="middle"
                rowKey="key"
                bordered
              />
            </Card>

            <Alert
              message="نکات مهم"
              description="اطلاعات وارد شده را بررسی کنید. پس از تایید، تغییرات ذخیره خواهند شد."
              type="info"
              showIcon
            />

            {error && <div className="text-xs text-red-500 mb-2">{error}</div>}

            <div className="flex justify-between gap-3">
              <Button onClick={() => setCurrentStep(0)}>
                بازگشت به ویرایش
              </Button>
              <div className="flex gap-4">
                <Button type="primary" onClick={handleFinish} loading={loading}>
                  تایید و ذخیره
                </Button>
                <Button type="dashed" onClick={handlePrint}>
                  چاپ و ذخیره
                </Button>
              </div>
            </div>
          </div>
        )}
      </Spin>
    </Modal>
  );
}
