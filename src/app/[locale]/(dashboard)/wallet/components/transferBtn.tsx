"use client";

import { useState } from "react";
import { Modal, Form, Input, Select, message, Tooltip, Card } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

const { Option } = Select;

export type FlattenedWallet = {
  id: number;
  name: string;
  balance: number;
  currency: string;
  isChild: boolean;
  parentId?: number;
  parentName?: string;
};

export type TransferResult = {
  id: number;
  fromWalletId: number;
  toWalletId: number;
  fromWallet?: string;
  toWallet?: string;
  fromWalletName?: string;
  toWalletName?: string;
  amount: number;
  currency: string;
  date: string;
  note: string;
  status: string;
  fromParentId: number | null;
  toParentId: number | null;
};

type TransferFormValues = {
  fromWallet: number;
  toWallet: number;
  amount: string;
  status: "Pending" | "Approved" | "Rejected";
  note?: string;
};

type TransferModalProps = {
  open: boolean;
  wallets?: FlattenedWallet[];
  onClose?: () => void;
  onSuccess?: (transfer: TransferResult) => void;
};

function buildTransferResult(
  values: TransferFormValues,
  selectedFromWallet: FlattenedWallet | null,
  toWallet: FlattenedWallet | undefined,
): TransferResult {
  const transferStatus = values.status || "Pending";
  return {
    id: Date.now(),
    fromWalletId: values.fromWallet,
    toWalletId: values.toWallet,
    fromWallet: selectedFromWallet?.name,
    toWallet: toWallet?.name,
    fromWalletName: selectedFromWallet?.name,
    toWalletName: toWallet?.name,
    amount: parseFloat(values.amount),
    currency: selectedFromWallet?.currency ?? "USD",
    date: new Date().toISOString().slice(0, 10),
    note: values.note || "",
    status: transferStatus,
    fromParentId: selectedFromWallet?.parentId ?? null,
    toParentId: toWallet?.parentId ?? null,
  };
}

const TransferModal = ({
  open,
  wallets = [],
  onClose,
  onSuccess,
}: TransferModalProps) => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm<TransferFormValues>();

  const fromWalletId = Form.useWatch("fromWallet", form);
  const amount = Form.useWatch("amount", form) ?? "";

  const selectedFromWallet = fromWalletId
    ? (wallets.find((w) => w.id === fromWalletId) ?? null)
    : null;

  const handleClose = () => {
    form.resetFields();
    onClose?.();
  };

  const formatCurrency = (
    num: number | string | null | undefined,
    currency?: string,
  ) => {
    const parsed = typeof num === "string" ? parseFloat(num) : num;
    if (parsed !== 0 && !parsed) return "";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency ?? selectedFromWallet?.currency ?? "USD",
    }).format(parsed);
  };

  const remainingBalance =
    selectedFromWallet != null
      ? selectedFromWallet.balance - (parseFloat(amount) || 0)
      : null;

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const transferAmount = parseFloat(values.amount);

      if (values.fromWallet === values.toWallet) {
        message.error("From and To wallets cannot be the same");
        return;
      }

      if (
        selectedFromWallet != null &&
        transferAmount > selectedFromWallet.balance
      ) {
        message.error("Amount exceeds From Wallet balance");
        return;
      }

      setLoading(true);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const toWallet = wallets.find((w) => w.id === values.toWallet);
      const transferResult = buildTransferResult(
        values,
        selectedFromWallet,
        toWallet,
      );
      const transferStatus = transferResult.status;

      if (transferStatus === "Approved" && selectedFromWallet) {
        message.success(
          `Transferred ${formatCurrency(transferAmount)} from ${selectedFromWallet.name} to ${toWallet?.name ?? "destination"} successfully!`,
        );
      } else if (transferStatus === "Pending") {
        message.info("Transfer request is pending approval.");
      } else if (transferStatus === "Rejected") {
        message.error("Transfer request has been rejected.");
      }

      form.resetFields();
      onSuccess?.(transferResult);
    } catch (err) {
      console.error(err);
      message.error("Transfer failed. Please check fields.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Transfer Funds"
      open={open}
      onCancel={handleClose}
      okText="Transfer"
      confirmLoading={loading}
      onOk={handleOk}
      destroyOnClose
    >
      <Form
        layout="vertical"
        form={form}
        initialValues={{ status: "Pending" }}
        className="flex flex-col "
      >
        <div className="md:col-span-2 flex flex-col md:flex-row gap-4 mt-4">
          <Card
            title="Current Balance"
            size="small"
            className="flex-1"
            styles={{
              header: { backgroundColor: "#f0fff4", color: "#065f46" },
              body: {
                padding: "1rem",
                fontSize: "1.125rem",
                fontWeight: 600,
                backgroundColor: "#f0fff4",
                color: "#065f46",
              },
            }}
          >
            {formatCurrency(selectedFromWallet?.balance) || formatCurrency(0)}
          </Card>

          <Card
            size="small"
            title="Transfer Amount"
            className="flex-1"
            styles={{
              header: { backgroundColor: "#eff6ff", color: "#1e40af" },
              body: {
                padding: "1rem",
                fontSize: "1.125rem",
                fontWeight: 600,
                backgroundColor: "#eff6ff",
                color: "#1e40af",
              },
            }}
          >
            {formatCurrency(amount) || formatCurrency(0)}
          </Card>

          <Card
            size="small"
            title="Remaining Balance"
            className="flex-1"
            styles={{
              header: { backgroundColor: "#fffbeb", color: "#b45309" },
              body: {
                padding: "1rem",
                fontSize: "1.125rem",
                fontWeight: 600,
                backgroundColor: "#fffbeb",
                color: "#b45309",
              },
            }}
          >
            {formatCurrency(remainingBalance) || formatCurrency(0)}
          </Card>
        </div>
        <div className="flex flex-col justify-between gap-4">
          <Form.Item
            className="max-w-full"
            name="fromWallet"
            label={
              <span className="text-red-400">
                From Wallet{" "}
                <Tooltip title="Select the source wallet for this transfer.">
                  <InfoCircleOutlined />
                </Tooltip>
              </span>
            }
            rules={[
              { required: true, message: "Please select a source wallet" },
            ]}
          >
            <Select
              className="max-w-full"
              style={{ width: "100%" }}
              placeholder="Select source wallet"
              onChange={() => {
                form.setFieldValue("amount", undefined);
                form.setFieldValue("toWallet", undefined);
              }}
              aria-label="From Wallet"
            >
              {wallets
                .filter((w) => w.isChild)
                .map((w) => (
                  <Option key={w.id} value={w.id}>
                    {w.name} ({w.currency}) -{" "}
                    {formatCurrency(w.balance, w.currency)}
                    {w.parentName ? ` (Child of ${w.parentName})` : ""}
                  </Option>
                ))}
            </Select>
          </Form.Item>

          <Form.Item
            className="max-w-full"
            name="toWallet"
            label={
              <span>
                To Wallet{" "}
                <Tooltip title="Select the destination wallet for this transfer.">
                  <InfoCircleOutlined />
                </Tooltip>
              </span>
            }
            rules={[
              { required: true, message: "Please select a destination wallet" },
            ]}
          >
            <Select
              className="max-w-full"
              style={{ width: "100%" }}
              placeholder="Select destination wallet"
              aria-label="To Wallet"
            >
              {wallets
                .filter((w) => w.isChild && w.id !== selectedFromWallet?.id)
                .map((w) => (
                  <Option key={w.id} value={w.id}>
                    {w.name} ({w.currency}) -{" "}
                    {formatCurrency(w.balance, w.currency)}
                    {w.parentName ? ` (Child of ${w.parentName})` : ""}
                  </Option>
                ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="status"
            label={
              <span>
                Status{" "}
                <Tooltip title="Set transfer status (Pending, Approved, Rejected).">
                  <InfoCircleOutlined />
                </Tooltip>
              </span>
            }
            rules={[
              { required: true, message: "Please select transfer status" },
            ]}
          >
            <Select placeholder="Select status" aria-label="Transfer Status">
              <Option value="Pending">Pending</Option>
              <Option value="Approved">Approved</Option>
              <Option value="Rejected">Rejected</Option>
            </Select>
          </Form.Item>
        </div>

        <Form.Item
          name="amount"
          label={
            <span>
              Amount{" "}
              <Tooltip title="Enter the amount to transfer. Cannot exceed From Wallet balance.">
                <InfoCircleOutlined />
              </Tooltip>
            </span>
          }
          rules={[
            { required: true, message: "Please enter an amount" },
            {
              validator: (_, value) => {
                if (!selectedFromWallet || !value) return Promise.resolve();
                if (parseFloat(value) > selectedFromWallet.balance) {
                  return Promise.reject(new Error("Amount exceeds balance"));
                }
                if (parseFloat(value) <= 0) {
                  return Promise.reject(new Error("Enter a positive number"));
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input
            type="number"
            placeholder="Enter amount"
            aria-label="Transfer Amount"
          />
        </Form.Item>

        <Form.Item name="note" label="Note">
          <Input.TextArea
            placeholder="Optional note"
            aria-label="Transfer Note"
            rows={1}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TransferModal;
