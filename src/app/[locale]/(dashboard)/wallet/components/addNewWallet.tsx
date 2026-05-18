"use client";

import { Button, Form, Input, Modal, Radio, Select, notification } from "antd";
import { useState } from "react";

const { Option } = Select;

export type ParentWalletOption = {
  id: number;
  name: string;
  currency: string;
};

export type NewWalletData = {
  id: number;
  name: string;
  type: string;
  currency: string;
  balance: number;
  children?: unknown[];
  parentId: number | null;
};

type WalletFormValues = {
  walletType: "parent" | "child";
  name: string;
  currency?: string;
  initialBalance?: string;
  group: string;
  parentId?: number;
};

type AddWalletFormProps = {
  open: boolean;
  parentOptions?: ParentWalletOption[];
  onClose?: () => void;
  onSuccess?: (wallet: NewWalletData) => void;
  onAddWallet?: (wallet: NewWalletData) => void;
  onAddChild?: (wallet: NewWalletData) => void;
};

const AddWalletForm = ({
  open,
  parentOptions = [],
  onClose,
  onSuccess,
  onAddWallet,
  onAddChild,
}: AddWalletFormProps) => {
  const [form] = Form.useForm<WalletFormValues>();

  const [api, contextHolder] = notification.useNotification();
  const [loading, setLoading] = useState(false);
  const walletType = Form.useWatch("walletType", form) ?? "parent";

  const handleClose = () => {
    form.resetFields();
    onClose?.();
  };

  const notifySuccess = (msg: string) => {
    api.open({
      title: "Success",
      description: msg,
      type: "success",
      placement: "topRight",
    });
  };

  const notifyError = (msg: string) => {
    api.open({
      title: "Error",
      description: msg,
      type: "error",
      placement: "topRight",
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const walletData: NewWalletData = {
        id: Date.now(),
        name: values.name,
        type: values.group,
        currency:
          walletType === "parent"
            ? (values.currency ?? "USD")
            : (parentOptions.find((p) => p.id === values.parentId)?.currency ??
              "USD"),
        balance: walletType === "child" ? Number(values.initialBalance) : 0,
        children: walletType === "parent" ? [] : undefined,
        parentId: walletType === "child" ? (values.parentId ?? null) : null,
      };

      setLoading(true);
      // TODO: Replace with real API call to create wallet
      await new Promise((res) => setTimeout(res, 500));

      if (walletType === "parent") {
        onAddWallet?.(walletData);
      } else {
        onAddChild?.(walletData);
      }

      notifySuccess(
        `${walletType === "parent" ? "Parent" : "Child"} wallet created successfully`,
      );

      form.resetFields();
      onSuccess?.(walletData);
      handleClose();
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
        onCancel={handleClose}
        destroyOnClose
        footer={[
          <Button key="cancel" onClick={handleClose}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
          >
            {walletType === "parent"
              ? "Create Parent Wallet"
              : "Create Child Wallet"}
          </Button>,
        ]}
      >
        <Form
          layout="vertical"
          form={form}
          initialValues={{ walletType: "parent" }}
        >
          <Form.Item name="walletType">
            <Radio.Group optionType="button" buttonStyle="solid">
              <Radio.Button value="parent">Parent</Radio.Button>
              <Radio.Button value="child">Child</Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            name="name"
            label="Wallet Name"
            rules={[{ required: true, message: "Required" }]}
          >
            <Input />
          </Form.Item>

          {walletType === "parent" && (
            <Form.Item
              name="currency"
              label="Currency"
              rules={[{ required: true }]}
            >
              <Select>
                <Option value="USD">USD</Option>
                <Option value="AFN">AFN</Option>
              </Select>
            </Form.Item>
          )}

          {walletType === "child" && (
            <Form.Item
              name="initialBalance"
              label="Initial Balance"
              rules={[{ required: true }]}
            >
              <Input type="number" />
            </Form.Item>
          )}

          <Form.Item
            name="group"
            label="Account Group"
            rules={[{ required: true }]}
          >
            <Select>
              <Option value="Cash">Cash</Option>
              <Option value="Bank">Bank</Option>
            </Select>
          </Form.Item>

          {walletType === "child" && (
            <Form.Item
              name="parentId"
              label="Parent Wallet"
              rules={[{ required: true }]}
            >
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
