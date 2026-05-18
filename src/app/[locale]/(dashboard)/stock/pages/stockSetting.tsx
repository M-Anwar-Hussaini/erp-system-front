// @ts-nocheck
"use client";
// @ts-nocheck

import { useState, useEffect } from "react";
import {
  Layout,
  Menu,
  Card,
  Form,
  Input,
  Switch,
  Button,
  InputNumber,
  Space,
  Divider,
  message,
  Select,
  DatePicker,
} from "antd";
import { useParams, useRouter } from "next/navigation";
import General from "../components/stockSetting/general";
import Units from "../components/stockSetting/units";
import InitialStock from "../components/stockSetting/initialStock";

const { Sider, Content } = Layout;

export default function WarehouseFormPage() {
  const [form] = Form.useForm();
  const router = useRouter();
  const params = useParams();
  const isEdit = params.id !== "new";

  const [activeSection, setActiveSection] = useState("general");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      // Mock fetch for edit
      form.setFieldsValue({
        name: "Main Warehouse",
        code: "WH-01",
        allowNegative: false,
        units: [{ name: "Piece", isBase: true, rate: 1 }],
        stock: [],
        newStock: [],
      });
    }
  }, [isEdit]);

  const onFinish = (values) => {
    const baseUnits = values.units?.filter((u) => u.isBase);
    if (!baseUnits || baseUnits.length !== 1) {
      message.error("Exactly one Base Unit required");
      return;
    }

    setLoading(true);
    console.log(values); // ارسال به API

    setTimeout(() => {
      message.success("Warehouse Saved");
      setLoading(false);
      router.push("/warehouses");
    }, 800);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "general":
        return (
          <General />
        );

      case "units":
        return (
          <Units />
        );

        

      case "initial_stock":
        return (
          <InitialStock />
        );

     

      default:
        return null;
    }
  };

  return (
    <Layout style={{ background: "#fff" }}>
      <Sider
        width={240}
        theme="light"
        style={{ background: "#fff", borderRight: "1px solid #E6EAF0" }}
      >
        <div style={{ padding: 24, fontWeight: 600 }}>Warehouse</div>

        <Menu
          mode="inline"
          selectedKeys={[activeSection]}
          onClick={(e) => setActiveSection(e.key)}
          style={{  borderRight: 0 }}
          items={[
            { key: "general", label: "General" },
            { key: "units", label: "Units of Measure" },
            { key: "initial_stock", label: "Initial Stock" },
          ]}
        />
      </Sider>

      <Content style={{ padding: 32, maxWidth: 1000 }}>
        <Form layout="vertical" form={form} onFinish={onFinish} initialValues={{
          units: [{ name: "", isBase: true, rate: 1 }],
          stock: [],
          newStock: [],
        }}>
          {renderSection()}

          <Divider />

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Space>
              <Button onClick={() => router.back()}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                Save Warehouse
              </Button>
            </Space>
          </div>
        </Form>
      </Content>
    </Layout>
  );
}