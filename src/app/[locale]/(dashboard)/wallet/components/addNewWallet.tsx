// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Button, Radio, notification } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

const { Option } = Select;

const AddWalletForm = ({
  open,
  parentOptions = [],
  onClose,
  onSuccess,
  onAddWallet,
  onAddChild,
}) => {
  const [form] = Form.useForm();

  // ✅ Notification Hook
  const [api, contextHolder] = notification.useNotification();
  const [loading, setLoading] = useState(false);
  const [walletType, setWalletType] = useState("parent");

  useEffect(() => {
  if (!open) {
    form.resetFields();
    setWalletType("parent");
  }
}, [open]);

  // ============================
  // 🔔 Notification Helpers
  // ============================
  const notifySuccess = (msg) => {
    api.open({
      title: "Success",
      description: msg,
      type: "success",
      placement: "topRight",
    });
  };

  const notifyError = (msg) => {
    api.open({
      title: "Error",
      description: msg,
      type: "error",
      placement: "topRight",
    });
  };

  // ============================
  // 📌 Submit Handler
  // ============================
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
const walletData = {
  id: Date.now(),
  name: values.name,
  type: values.group,
  currency: walletType === "parent"
    ? values.currency
    : parentOptions.find(p => p.id === values.parentId)?.currency || "USD",
  balance: walletType === "child" ? Number(values.initialBalance) : 0,
  children: walletType === "parent" ? [] : undefined,
  parentId: walletType === "child" ? values.parentId : null,
};

      setLoading(true);
      // TODO: Replace with real API call to create wallet
      // Example: const response = await api.post('/wallets', walletData);
      // Then call onAddWallet(response.data) or onAddChild(response.data)
      await new Promise((res) => setTimeout(res, 500)); // simulate API

    if (walletType === "parent") {
  onAddWallet?.(walletData);
} else {
  onAddChild?.(walletData);
}

      notifySuccess(
        `${walletType === "parent" ? "Parent" : "Child"} wallet created successfully`
      );

      form.resetFields();
      setWalletType("parent");
      onSuccess?.(walletData);
      onClose?.();
    } catch (err) {
      console.error(err);
      notifyError("Please check the form fields");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {contextHolder}

      <Modal
        title="Add Wallet"
        open={open}
        onCancel={onClose}
        destroyOnClose
        footer={[
          <Button key="cancel" onClick={onClose}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
          >
            {walletType === "parent" ? "Create Parent Wallet" : "Create Child Wallet"}
          </Button>,
        ]}
      >
        <Form layout="vertical" form={form}>
          {/* Wallet Type */}
          <Form.Item name="walletType" initialValue="parent">
            <Radio.Group
              onChange={(e) => setWalletType(e.target.value)}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="parent">Parent</Radio.Button>
              <Radio.Button value="child">Child</Radio.Button>
            </Radio.Group>
          </Form.Item>

          {/* Name */}
          <Form.Item
            name="name"
            label="Wallet Name"
            rules={[{ required: true, message: "Required" }]}
          >
            <Input />
          </Form.Item>

          {/* Currency */}
          {walletType === "parent" && (
            <Form.Item name="currency" label="Currency" rules={[{ required: true }]}>
              <Select>
                <Option value="USD">USD</Option>
                <Option value="AFN">AFN</Option>
              </Select>
            </Form.Item>
          )}

          {/* Initial Balance */}
          {walletType === "child" && (
            <Form.Item
              name="initialBalance"
              label="Initial Balance"
              rules={[{ required: true }]}
            >
              <Input type="number" />
            </Form.Item>
          )}

          {/* Group */}
          <Form.Item name="group" label="Account Group" rules={[{ required: true }]}>
            <Select>
              <Option value="Cash">Cash</Option>
              <Option value="Bank">Bank</Option>
            </Select>
          </Form.Item>

          {/* Parent Selection */}
          {walletType === "child" && (
            <Form.Item name="parentId" label="Parent Wallet" rules={[{ required: true }]}>
              <Select>
                {parentOptions.map((p) => (
                  <Option key={p.id} value={p.id}>
                    {p.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
};

export default AddWalletForm;