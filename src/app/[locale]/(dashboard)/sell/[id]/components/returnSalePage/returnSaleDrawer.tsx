// @ts-nocheck
"use client";
// @ts-nocheck

import { Drawer, Button, Form, InputNumber, Input, Space, Divider, Select, DatePicker, Table, notification } from "antd";
import { useState, useEffect } from "react";
import dayjs from "dayjs";

const { Option } = Select;

export default function ReturnSaleDrawer({ visible, onClose, record, onReturn }) {
  const [form] = Form.useForm();
  const [returnItems, setReturnItems] = useState([]);
  const [returnType, setReturnType] = useState("partial");

  useEffect(() => {
    if (record) {
      const itemsWithReturn = record.items.map((item) => ({
        ...item,
        returnQty: 0,
        returnReason: "",
      }));
      setReturnItems(itemsWithReturn);
      form.resetFields();
      setReturnType("partial");
    }
  }, [record, form]);

  const handleReturnTypeChange = (val) => {
    setReturnType(val);
    if (val === "full") {
      setReturnItems((prev) =>
        prev.map((item) => ({
          ...item,
          returnQty: item.quantity - item.returned,
        }))
      );
    } else {
      setReturnItems((prev) =>
        prev.map((item) => ({
          ...item,
          returnQty: 0,
        }))
      );
    }
  };

  const handleQtyChange = (index, value) => {
    setReturnItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, returnQty: value || 0 } : item
      )
    );
  };

  const handleReasonChange = (index, value) => {
    setReturnItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, returnReason: value } : item
      )
    );
  };

  const handleReturnAll = () => {
    setReturnItems((prev) =>
      prev.map((item) => ({
        ...item,
        returnQty: item.quantity - item.returned,
      }))
    );
  };

  const handleSubmit = () => {
    if (!record) return;

    const updatedItems = returnItems.map((item) => ({
      ...item,
      returned: item.returned + (item.returnQty || 0),
    }));

    const fullyReturned = updatedItems.every(
      (item) => item.returned >= item.quantity
    );

    const updatedRecord = {
      ...record,
      items: updatedItems,
      returned: fullyReturned,
      returnType,
      warehouse: form.getFieldValue("warehouse"),
      returnCondition: form.getFieldValue("returnCondition"),
      returnReason: form.getFieldValue("returnReason"),
      notes: form.getFieldValue("notes"),
      returnDate: form.getFieldValue("returnDate"),
    };

    onReturn(updatedRecord);

    // Notification
    notification.success({
      message: "Return Processed",
      description: fullyReturned
        ? "All items have been fully returned."
        : "Partial return has been processed successfully.",
      placement: "topRight",
    });

    onClose();
  };

  const columns = [
    { title: "Product", dataIndex: "product" },
    { title: "Purchased Qty", dataIndex: "quantity" },
    { title: "Already Returned", dataIndex: "returned" },
    {
      title: "Return Qty",
      render: (_, item, index) => (
        <InputNumber
          min={0}
          max={item.quantity - item.returned}
          value={item.returnQty}
          onChange={(val) => handleQtyChange(index, val)}
        />
      ),
    },
    {
      title: "Reason",
      render: (_, item, index) => (
        <Input
          value={item.returnReason}
          placeholder="Optional"
          onChange={(e) => handleReasonChange(index, e.target.value)}
        />
      ),
    },
  ];

  return (
    <Drawer
      title={`Return Sale - ${record?.invoice || ""}`}
      width={650}
      onClose={onClose}
      open={visible}
      bodyStyle={{ paddingBottom: 24 }}
      destroyOnClose
    >
      {record && (
        <Form form={form} layout="vertical">
          <Space direction="vertical" size="small" style={{ width: "100%" }}>
            <Form.Item
              label="Return Type"
              name="returnType"
              initialValue="partial"
              rules={[{ required: true, message: "Select return type" }]}
            >
              <Select onChange={handleReturnTypeChange}>
                <Option value="full">Full Return</Option>
                <Option value="partial">Partial Return</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Warehouse / Storage"
              name="warehouse"
              rules={[{ required: true, message: "Select warehouse" }]}
            >
              <Select placeholder="Select warehouse">
                <Option value="main">Main Warehouse</Option>
                <Option value="branch1">Branch 1</Option>
                <Option value="branch2">Branch 2</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Return Condition"
              name="returnCondition"
              rules={[{ required: true, message: "Select return condition" }]}
            >
              <Select placeholder="Select condition">
                <Option value="good">Good / Intact</Option>
                <Option value="damaged">Damaged</Option>
                <Option value="other">Other</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Return Reason"
              name="returnReason"
              rules={[{ required: true, message: "Provide reason for return" }]}
            >
              <Input placeholder="Reason for return" />
            </Form.Item>

            <Form.Item label="Notes (optional)" name="notes">
              <Input placeholder="Any additional notes" />
            </Form.Item>

            <Form.Item
              label="Return Date"
              name="returnDate"
              initialValue={dayjs()}
              rules={[{ required: true, message: "Select return date" }]}
            >
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </Space>

          <Divider />

          {returnType === "partial" && (
            <>
              <Table
                dataSource={returnItems}
                columns={columns}
                rowKey={(item) => item.product}
                pagination={false}
                size="small"
              />
              <Button onClick={handleReturnAll} style={{ marginTop: 10 }}>
                Return All
              </Button>
            </>
          )}

          <Button
            type="primary"
            block
            style={{ marginTop: 20 }}
            onClick={handleSubmit}
          >
            Confirm Return
          </Button>
        </Form>
      )}
    </Drawer>
  );
}
