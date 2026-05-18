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
  Row,
  Col,
  InputNumber,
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
import { Option } from "antd/es/mentions";

const { TextArea } = Input;
const { Title } = Typography;

export default function AddNewSupplierDrawer({
  open,
  SupplierName,
  setOpen,
  onAddSupplier,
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
        title:"Supplier added",
        description:"the Supplier added successfuly"
      })
      const values = await form.validateFields();
      setLoading(true);

      onAddSupplier({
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
    if (open && SupplierName) {
      form.setFieldsValue({ name: SupplierName });
    }
  }, [open, SupplierName, form]);

  return (
    <Drawer
      title="Add New Supplier"
      placement="right"
      size={600}
      open={open}
      onClose={() => setOpen(false)}
      style={{ backgroundColor: token.colorBgContainer }}
      stylesbody={{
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
            value={SupplierName}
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
          label="Supplier Group"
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
         <Row gutter={16}>
            <Col xs={24} md={12}>
                <Form.Item
                    label="Initial Balance"
                    name={[ "initialBalance"]}
                    fieldKey={[ "initialBalance"]}
                         rules={[{ required: true, message: "this field is required" }]}
      
                >
                    <InputNumber style={{ width: "100%" }} placeholder="e.g. 5000" />
                </Form.Item>
            </Col>
            <Col xs={24} md={12}>
                <Form.Item
                    label="Balance Type"
                    name={[ "balanceType"]}
                    fieldKey={[ "balanceType"]}
                      rules={[{ required: true, message: "this field is required" }]}
                >
                    <Select  placeholder={"select belance type"}>
                        <Option value="debit">Debit</Option>
                        <Option value="credit">Credit</Option>
                    </Select>
                </Form.Item>
            </Col>
        </Row>
   
       

        <Form.Item name="address" label="Address" className="col-span-2">
          <TextArea rows={1} placeholder="Supplier address" />
        </Form.Item>

        <div className="col-span-2 flex flex-col w-full justify-center gap-2 mt-4">
          <Button
            style={{ width: "100%" }}
            type="primary"
            onClick={handleSubmit}
            loading={loading}
          >
            Add Supplier
          </Button>
          <Button style={{ width: "100%" }} onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </Form>
    </Drawer>
  );
}
