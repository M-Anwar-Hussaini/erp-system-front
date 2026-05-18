// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useRef, useEffect } from "react";
import {
  Card,
  Form,
  Input,
  Select,
  DatePicker,
  Table,
  Button,
  Space,
  InputNumber,
  Typography,
  Divider,
  Row,
  Col,
  Tag,
  message,
} from "antd";
import {
  DeleteOutlined,
  SendOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Title, Text } = Typography;

/* ---------------- MOCK DATA ---------------- */

const warehouses = [
  { id: 1, name: "Main Warehouse" },
  { id: 2, name: "Production Warehouse" },
  { id: 3, name: "Spare Parts Warehouse" },
];

const transferStatuses = [
  { value: "Draft", color: "default" },
  { value: "In Transit", color: "processing" },
  { value: "Completed", color: "green" },
  { value: "Cancelled", color: "red" },
];

const products = [
  { id: 1, code: "RM-001", name: "Raw Material A", stock: 500, barcode: "111" },
  { id: 2, code: "FP-002", name: "Finished Product B", stock: 200, barcode: "222" },
  { id: 3, code: "PK-003", name: "Packaging Box", stock: 1000, barcode: "333" },
  { id: 4, code: "RM-004", name: "Raw Material C", stock: 350, barcode: "444" },
];

/* ---------------- COMPONENT ---------------- */

export default function StockTransferPage() {
  const [form] = Form.useForm();
  const [items, setItems] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const selectRefs = useRef({});
  const autoAddLock = useRef(false);

  /* ---------------- INIT ---------------- */

  useEffect(() => {
    addItem();
  }, []);

  const addItem = () => {
    const newKey = Date.now() + Math.random();

    setItems((prev) => [
      ...prev,
      { key: newKey, productId: null, available: 0, quantity: 1 },
    ]);

    setTimeout(() => {
      selectRefs.current[newKey]?.focus();
    }, 150);
  };

  /* ---------------- REMOVE ---------------- */

  const removeItem = (key) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  /* ---------------- UPDATE ---------------- */

  const updateItem = (key, field, value) => {
    setItems((prev) => {
      const index = prev.findIndex((i) => i.key === key);
      if (index === -1) return prev;

      const current = prev[index];

      if (field === "productId") {
        const product = products.find((p) => p.id === value);
        if (!product) return prev;

        const existingIndex = prev.findIndex(
          (i) => i.productId === value && i.key !== key
        );

        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex].quantity += 1;
          return prev.filter((i) => i.key !== key);
        }

        const updated = [...prev];
        updated[index] = {
          ...current,
          productId: value,
          available: product.stock,
        };

        if (index === prev.length - 1 && !autoAddLock.current) {
          autoAddLock.current = true;
          setTimeout(() => {
            addItem();
            autoAddLock.current = false;
          }, 200);
        }

        return updated;
      }

      const updated = [...prev];
      updated[index] = { ...current, [field]: value };
      return updated;
    });
  };

  /* ---------------- BARCODE SUPPORT ---------------- */

  const handleSearch = (value, key) => {
    const product = products.find((p) => p.barcode === value);
    if (product) updateItem(key, "productId", product.id);
  };

  const totalQty = items.reduce((a, b) => a + (b.quantity || 0), 0);

  /* ---------------- SUBMIT ---------------- */

  const onSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (values.fromWarehouse === values.toWarehouse) {
        message.error("Source and Destination cannot be same");
        return;
      }

      const validItems = items.filter((i) => i.productId);
      if (!validItems.length) {
        message.error("Select at least one product");
        return;
      }

      setLoading(true);

      const newTransfer = {
        id: Date.now(),
        transferNo: values.transferNo,
        from: warehouses.find((w) => w.id === values.fromWarehouse)?.name,
        to: warehouses.find((w) => w.id === values.toWarehouse)?.name,
        date: dayjs(values.date).format("YYYY-MM-DD"),
        status: values.status,
      };

      setTimeout(() => {
        setHistory((prev) => [newTransfer, ...prev]);
        message.success("Transfer Saved");
        setLoading(false);
        form.resetFields();
        setItems([]);
        addItem();
      }, 500);
    } catch {}
  };

  /* ---------------- COLUMNS ---------------- */

  const columns = [
    {
     align:"center", title: "Product",
      dataIndex: "productId",
      render: (_, record) => (
        <Select
          ref={(el) => (selectRefs.current[record.key] = el)}
          showSearch
          placeholder="Search or Scan barcode..."
          value={record.productId}
          style={{ width: "100%" }}
          onChange={(value) =>
            updateItem(record.key, "productId", value)
          }
          onSearch={(value) => handleSearch(value, record.key)}
          filterOption={(input, option) =>
            option.label.toLowerCase().includes(input.toLowerCase())
          }
          options={products.map((p) => ({
            value: p.id,
            label: `${p.code} - ${p.name}`,
          }))}
        />
      ),
    },
    {
     align:"center", title: "Available",
      dataIndex: "available",
      width: 120,
      render: (v) => <Text type="secondary">{v}</Text>,
    },
    {
     align:"center", title: "Quantity",
      width: 150,
      render: (_, record) => (
        <InputNumber
          min={1}
          max={record.available || 1}
          style={{ width: "100%" }}
          value={record.quantity}
          onChange={(value) =>
            updateItem(record.key, "quantity", value)
          }
        />
      ),
    },
    {
      width: 60,
      render: (_, record) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeItem(record.key)}
        />
      ),
    },
  ];

  const historyColumns = [
    {align:"center", title: "Transfer No", dataIndex: "transferNo" },
    {align:"center", title: "From", dataIndex: "from" },
    {align:"center", title: "To", dataIndex: "to" },
    {align:"center", title: "Date", dataIndex: "date" },
    {
     align:"center", title: "Status",
      dataIndex: "status",
      filters: transferStatuses.map((s) => ({
        text: s.value,
        value: s.value,
      })),
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        const s = transferStatuses.find((x) => x.value === status);
        return <Tag color={s?.color}>{status}</Tag>;
      },
    },
  ];

  /* ---------------- UI ---------------- */

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Stock Transfer</Title>

      <Card style={{ marginBottom: 24 }}>
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            date: dayjs(),
            transferNo: `TR-${Date.now()}`,
            fromWarehouse: 1, // ✅ پیش فرض انتخاب شده
            status: "Draft",
          }}
        >
          <div  className="flex justify-between gap-4">
            <Col   style={{width:"100%"}}>
              <Form.Item name="transferNo" label="Transfer No">
                <Input disabled />
              </Form.Item>
            </Col>

            <Col   style={{width:"100%"}}>
              <Form.Item name="date" label="Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col   style={{width:"100%"}}>
              <Form.Item
                name="fromWarehouse"
                label="From Warehouse"
                rules={[{ required: true }]}
              >
                <Select>
                  {warehouses.map((w) => (
                    <Select.Option key={w.id} value={w.id}>
                      {w.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col   style={{width:"100%"}}>
              <Form.Item
                name="toWarehouse"
                label="To Warehouse"
                rules={[{ required: true }]}
              >
                <Select>
                  {warehouses.map((w) => (
                    <Select.Option key={w.id} value={w.id}>
                      {w.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col   style={{width:"100%"}}>
              <Form.Item name="status" label="Transfer Status">
                <Select>
                  {transferStatuses.map((s) => (
                    <Select.Option key={s.value} value={s.value}>
                      {s.value}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </div>

          

          

          <Divider />

          <Table
            columns={columns}
            dataSource={items}
            pagination={false}
            bordered
            rowKey="key"
            size="small"
          />
        </Form>

        <Button
          type="primary"
          icon={<SendOutlined />}
          loading={loading}
          style={{ width: "100%", marginTop: 16 }}
          onClick={onSubmit}
        >
          Save Transfer
        </Button>
      </Card>

      <Card title="Transfer History">
        <Table
          columns={historyColumns}
          dataSource={history}
          rowKey="id"
          pagination={{ pageSize: 5 }}
          size="small"
          bordered
        />
      </Card>
    </div>
  );
}