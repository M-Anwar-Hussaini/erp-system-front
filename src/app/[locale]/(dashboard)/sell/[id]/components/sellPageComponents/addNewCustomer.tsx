// @ts-nocheck
"use client";
// @ts-nocheck

import { useEffect, useState } from "react";
import {
  Drawer,
  Form,
  Input,
  Select,
  Button,
  Typography,
  theme as antdTheme,
  notification,
} from "antd";
import {
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  HomeOutlined,
  TeamOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useAppTranslations } from '@/hooks/use-app-translations';

const { TextArea } = Input;
const { Title } = Typography;

export default function AddNewCustomerDrawer({
  open,
  customerName,
  setOpen,
  onAddCustomer,
  defaultGroupOptions = [],
}) {
  const { darkmode } = useAppTranslations();
  const { useToken } = antdTheme;
  const { token } = useToken();

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      notification.success({
        placement:"top",
        title:"customer added",
        description:"the customer added successfuly"
      })
      const values = await form.validateFields();
      setLoading(true);

      onAddCustomer({
        ...values,
        group: values.group || "Default",
      });

      form.resetFields();
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const provinceList = ["mazar", "kabul"];

  const DistrictList = ["DistrictList1", "DistrictList2"];
  const CurrencyList = ["AFG", "Dollar"];
  useEffect(() => {
    if (open && customerName) {
      form.setFieldsValue({ name: customerName });
    }
  }, [open, customerName, form]);

  return (
    <Drawer
      title="Add New Customer"
      placement="right"
      size={600}
      open={open}
      onClose={() => setOpen(false)}
      style={{ backgroundColor: token.colorBgContainer }}
      bodyStyle={{
        paddingBottom: 20,
        overflowY: "hidden",
      }}
    >
      <Form
        form={form}
        layout="vertical"
        autoComplete="off"
        className="grid grid-cols-2 gap-4"
      >

        <Form.Item
          name="name"
          label="First Name"
          rules={[{ required: true, message: "First name is required" }]}
        >
          <Input
            prefix={<UserOutlined />}
            value={customerName}
            placeholder="First name"
          />
        </Form.Item>

        <Form.Item
          name="lastname"
          label="Last Name"
          rules={[{ required: true, message: "Last name is required" }]}
        >
          <Input prefix={<UserOutlined />} placeholder="Last name" />
        </Form.Item>

        <Form.Item
          name="phone/whatsapp"
          label="Phone/whatsapp"
          rules={[{ required: true, message: "Phone number is required" }]}
        >
          <Input prefix={<PhoneOutlined />} placeholder="Phone number" />
        </Form.Item>
        <Form.Item
          name="group"
          label="Customer Group"
          rules={[{ required: true, message: "Group is required" }]}
        >
          <Select placeholder="Select group" prefix={<TeamOutlined />}>
            {defaultGroupOptions.map((g) => (
              <Select.Option key={g} value={g}>
                {g}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
         <Form.Item
          name="Currency"
          label="Currency"
          rules={[{ required: true, message: "Currency is required" }]}
        >
          <Select placeholder="Select group" prefix={<TeamOutlined />}>
            {CurrencyList.map((g) => (
              <Select.Option key={g} value={g}>
                {g}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="province" label="Province">
          <Select placeholder="Select group" prefix={<TeamOutlined />}>
            {provinceList.map((g) => (
              <Select.Option key={g} value={g}>
                {g}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="District" label="District">
          <Select placeholder="Select group" prefix={<TeamOutlined />}>
            {DistrictList.map((g) => (
              <Select.Option key={g} value={g}>
                {g}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
       

        <Form.Item name="address" label="Address" className="col-span-2">
          <TextArea rows={1} placeholder="Customer address" />
        </Form.Item>

        <div className="col-span-2 flex flex-col w-full justify-center gap-2 mt-4">
          <Button
            style={{ width: "100%" }}
            type="primary"
            onClick={handleSubmit}
            loading={loading}
          >
            Add Customer
          </Button>
          <Button Style={{ width: "100%" }} onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </Form>
    </Drawer>
  );
}
