// @ts-nocheck
"use client";
// @ts-nocheck
import { Form, Modal, Input, Select, Popover, Button, Drawer } from "antd";
import React, { useState, useEffect } from "react";
import { InfoCircleOutlined } from "@ant-design/icons";
import { district, provinces } from "@/lib/constants/provinces&district";
// Fix: receive props as an object, then destructure
export default function AddShareholder({ open, closeAddModal }) {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [selectedProvince, setSelectedProvince] = useState();
  useEffect(() => {
    if (!open) {
      form.resetFields();
      setSelectedProvince(undefined);
    }
  }, [open, form]);
  // onOk: call the closeAddModal function (if provided)
  // When OK is clicked, validate form and log the shareholder name
  // Popover content for each field (simple Persian/Dari)
  const popovers = {
    name: "نام کامل سهامدار را وارد کنید.",
    lastname: "تخلص سهامدار را وارد کنید.",
    phone: "شماره تماس معتبر وارد کنید.",
    province: "ولایت را انتخاب کنید.",
    district: "ولسوالی را انتخاب کنید.",
  };
  const infoIcon = (content) => (
    <Popover content={content} placement="top">
      <InfoCircleOutlined className="mx-1 text-blue-500 cursor-pointer" />
    </Popover>
  );
  const onOk = async () => {
    setLoading(true);
    try {
      const values = await form.validateFields();
      console.log("Shareholder Data:", values);
      if (typeof closeAddModal === "function") closeAddModal();
    } catch (err) {
      // Validation failed
    } finally {
      setLoading(false);
    }
  };

  const afterclose = () => {};
  return (
    <Drawer
      open={open}
      onClose={() => {
        form.resetFields();
        setSelectedProvince(undefined);
        if (typeof closeAddModal === "function") closeAddModal();
      }}
      title={<span className="font-bold">افزودن سهامدار جدید</span>}
      width={600}
      destroyOnClose
      placement="right"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            onClick={() => {
              form.resetFields();
              setSelectedProvince(undefined);
              if (typeof closeAddModal === "function") closeAddModal();
            }}
          >
            انصراف
          </Button>
          <Button type="primary" loading={loading} onClick={onOk}>
            ثبت
          </Button>
        </div>
      }
    >
      <Form
        form={form}
        layout="vertical"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {/* Shareholder Name */}
        <Form.Item
          label={<span>نام سهامدار {infoIcon(popovers.name)}</span>}
          name="name"
          rules={[{ required: true, message: "لطفا نام سهامدار را وارد کنید" }]}
        >
          <Input placeholder="نام سهامدار را وارد کنید" />
        </Form.Item>
        {/* Shareholder Lastname */}
        <Form.Item
          label={<span>تخلص سهامدار {infoIcon(popovers.lastname)}</span>}
          name="lastname"
          rules={[
            { required: true, message: "لطفا تخلص سهامدار را وارد کنید" },
          ]}
        >
          <Input placeholder="تخلص سهامدار وارد کنید" />
        </Form.Item>
        {/* Phone */}
        <Form.Item
          label={<span>شماره تماس {infoIcon(popovers.phone)}</span>}
          name="phone"
          rules={[
            { required: true, message: "لطفا شماره تماس سهامدار را وارد کنید" },
          ]}
        >
          <Input placeholder="شماره تماس سهامدار وارد کنید" />
        </Form.Item>
        {/* Province */}
        <Form.Item
          label={<span>ولایت {infoIcon(popovers.province)}</span>}
          name="province"
          rules={[{ required: true, message: "ولایت را انتخاب کنید" }]}
        >
          <Select
            showSearch
            allowClear
            placeholder="ولایت را انتخاب کنید"
            onChange={(value) => setSelectedProvince(value)}
            options={provinces}
            optionFilterProp="label"
          />
        </Form.Item>
        {/* District */}
        <Form.Item
          label={<span>ولسوالی {infoIcon(popovers.district)}</span>}
          name="district"
          rules={[{ required: true, message: "ولسوالی را انتخاب کنید" }]}
        >
          <Select
            showSearch
            allowClear
            placeholder="ولسوالی را انتخاب کنید"
            disabled={!selectedProvince}
            options={selectedProvince ? district[selectedProvince] || [] : []}
            optionFilterProp="label"
          />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
