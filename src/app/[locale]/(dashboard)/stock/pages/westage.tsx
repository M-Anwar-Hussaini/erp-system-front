// @ts-nocheck
// File: app/stock/pages/WastagePage.jsx
"use client";

import React, { useState } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Input,
  InputNumber,
  Button,
  Select,
  DatePicker,
  Table,
  Typography,
} from "antd";

const { TextArea } = Input;
const { Option } = Select;
const { Title } = Typography;

// داده‌های نمونه
const productList = [
  { code: "P001", name: "محصول A", price: 1000 },
  { code: "P002", name: "محصول B", price: 2000 },
  { code: "P003", name: "محصول C", price: 1500 },
];

const unitList = ["عدد", "کیلوگرم", "لیتر", "بسته", "متر"];
const wastageTypeList = ["آسیب فیزیکی", "تاریخ مصرف گذشته", "تولید", "دیگر"];
const warehouseList = ["انبار اصلی", "انبار فرعی"];
const sectionList = ["بخش ۱", "بخش ۲", "بخش ۳"];

const WastagePage = () => {
  const [form] = Form.useForm();
  const [wastageData, setWastageData] = useState([]);
  const currentUser = "کاربر فعلی"; // در سیستم واقعی از auth گرفته می‌شود

  const handleAddWastage = (values) => {
    const selectedProduct = productList.find(
      (p) => p.code === values.product
    );

    const newEntry = {
      key: Date.now(),
      date: values.date.format("YYYY-MM-DD"),
      time: values.date.format("HH:mm:ss"),
      warehouse: values.warehouse,
      section: values.section,
      productCode: selectedProduct.code,
      productName: selectedProduct.name,
      quantity: values.quantity,
      unit: values.unit,
      wastageType: values.wastageType,
      unitPrice: selectedProduct.price,
      totalValue: selectedProduct.price * values.quantity,
      reason: values.reason,
      user: currentUser,
    };

    setWastageData([newEntry, ...wastageData]);
    form.resetFields();
  };

  const columns = [
    {align:"center", title: "تاریخ", dataIndex: "date", key: "date" },
    {align:"center", title: "ساعت", dataIndex: "time", key: "time" },
    {align:"center", title: "انبار", dataIndex: "warehouse", key: "warehouse" },
    {align:"center", title: "بخش", dataIndex: "section", key: "section" },
    {align:"center", title: "کد محصول", dataIndex: "productCode", key: "productCode" },
    {align:"center", title: "محصول", dataIndex: "productName", key: "productName" },
    {align:"center", title: "تعداد", dataIndex: "quantity", key: "quantity" },
    {align:"center", title: "واحد", dataIndex: "unit", key: "unit" },
    {align:"center", title: "نوع ضایعات", dataIndex: "wastageType", key: "wastageType" },
    {align:"center", title: "قیمت واحد", dataIndex: "unitPrice", key: "unitPrice" },
    {align:"center", title: "مقدار ریالی", dataIndex: "totalValue", key: "totalValue" },
    {align:"center", title: "علت", dataIndex: "reason", key: "reason" },
    {align:"center", title: "ثبت‌کننده", dataIndex: "user", key: "user" },
  ];

  return (
    <div style={{ padding: "24px", maxWidth: "1300px", margin: "0 auto" }}>
   

      {/* فرم ثبت ضایعات */}
      <Card style={{ marginBottom: "32px" }} title="        ثبت و گزارش ضایعات انبار ">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddWastage}
          autoComplete="off"
        >
          <Row gutter={16}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="انبار"
                name="warehouse"
                rules={[{ required: true, message: "لطفاً انبار را انتخاب کنید" }]}
              >
                <Select placeholder="انتخاب انبار">
                  {warehouseList.map((w) => (
                    <Option key={w} value={w}>
                      {w}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="بخش / قفسه"
                name="section"
                rules={[{ required: true, message: "لطفاً بخش را انتخاب کنید" }]}
              >
                <Select placeholder="انتخاب بخش">
                  {sectionList.map((s) => (
                    <Option key={s} value={s}>
                      {s}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="محصول"
                name="product"
                rules={[{ required: true, message: "لطفاً محصول را انتخاب کنید" }]}
              >
                <Select
                  showSearch
                  placeholder="انتخاب محصول"
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  allowClear
                >
                  {productList.map((p) => (
                    <Option key={p.code} value={p.code}>
                      {p.name} ({p.code})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={3}>
              <Form.Item
                label="تعداد"
                name="quantity"
                rules={[{ required: true, message: "لطفاً تعداد را وارد کنید" }]}
              >
                <InputNumber min={1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={3}>
              <Form.Item
                label="واحد اندازه‌گیری"
                name="unit"
                rules={[{ required: true, message: "لطفاً واحد را انتخاب کنید" }]}
              >
                <Select placeholder="انتخاب واحد">
                  {unitList.map((unit) => (
                    <Option key={unit} value={unit}>
                      {unit}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="نوع ضایعات"
                name="wastageType"
                rules={[{ required: true, message: "لطفاً نوع ضایعات را انتخاب کنید" }]}
              >
                <Select placeholder="نوع ضایعات">
                  {wastageTypeList.map((type) => (
                    <Option key={type} value={type}>
                      {type}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label="تاریخ و ساعت"
                name="date"
                rules={[{ required: true, message: "لطفاً تاریخ و ساعت را انتخاب کنید" }]}
              >
                <DatePicker
                  showTime={{ format: "HH:mm:ss" }}
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item
                label="علت ضایعات"
                name="reason"
                rules={[{ required: true, message: "لطفاً علت را وارد کنید" }]}
              >
                <TextArea rows={2} placeholder="علت ضایعات را توضیح دهید" />
              </Form.Item>
            </Col>
          </Row>

          <Button type="primary" htmlType="submit" style={{ marginTop: 8 }}>
            ثبت ضایعات
          </Button>
        </Form>
      </Card>

      {/* جدول گزارش */}
      <Card title=" گزارش ضایعات">
       
        <Table
          columns={columns}
          dataSource={wastageData}
          pagination={{ pageSize: 5 }}
          bordered
          rowKey="key"
          size="small"
        />
      </Card>
    </div>
  );
};

export default WastagePage;