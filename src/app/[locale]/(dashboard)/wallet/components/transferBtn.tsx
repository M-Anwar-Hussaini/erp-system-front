// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { Modal, Form, Input, Select, message, Tooltip, Card } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

const { Option } = Select;

/**
 * 📌 TransferModal (Enhanced with Balance Cards)
 * Props:
 * - open: boolean - show/hide modal
 * - wallets: array - all wallets with balances {id, name, balance, currency}
 * - onClose: function
 * - onSuccess: function - callback after successful transfer
 */
const TransferModal = ({ open, wallets = [], onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const [selectedFromWallet, setSelectedFromWallet] = useState(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (!open) {
      form.resetFields();
      setSelectedFromWallet(null);
      setAmount("");
    }
  }, [open, form]);

  // Format number as currency
  const formatCurrency = (num) => {
    if (!num && num !== 0) return "";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: selectedFromWallet?.currency || "USD" }).format(num);
  };

  const remainingBalance = selectedFromWallet
    ? selectedFromWallet.balance - (parseFloat(amount) || 0)
    : null;

  // ============================
  // Handle Submit
  // ============================
  const handleOk = async () => {
    try {
      const values = await form.validateFields();

      if (values.fromWallet === values.toWallet) {
        message.error("From and To wallets cannot be the same");
        return;
      }

      if (amount > selectedFromWallet?.balance) {
        message.error("Amount exceeds From Wallet balance");
        return;
      }

      setLoading(true);

      // ============================
      // TODO: Replace with real backend API call
      // Example:
      // const transferData = {
      //   fromWalletId: values.fromWallet,
      //   toWalletId: values.toWallet,
      //   amount: parseFloat(amount),
      //   currency: selectedFromWallet.currency,
      //   note: values.note,
      // };
      // const response = await api.post('/transfers', transferData);
      // Then call onSuccess() to refetch data
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const toWallet = wallets.find((w) => w.id === values.toWallet);
      const transferStatus = values.status || "Pending";
      const transferResult = {
        id: Date.now(),
        fromWalletId: values.fromWallet,
        toWalletId: values.toWallet,
        fromWallet: selectedFromWallet?.name,
        toWallet: toWallet?.name,
        fromWalletName: selectedFromWallet?.name,
        toWalletName: toWallet?.name,
        amount: parseFloat(amount),
        currency: selectedFromWallet?.currency || "USD",
        date: new Date().toISOString().slice(0, 10),
        note: values.note || "",
        status: transferStatus,
        fromParentId: selectedFromWallet?.parentId || null,
        toParentId: toWallet?.parentId || null,
      };

      if (transferStatus === "Approved") {
        message.success(
          `Transferred ${formatCurrency(amount)} from ${selectedFromWallet.name} to ${toWallet?.name} successfully!`
        );
      } else if (transferStatus === "Pending") {
        message.info(`Transfer request is pending approval.`);
      } else if (transferStatus === "Rejected") {
        message.error(`Transfer request has been rejected.`);
      }

      form.resetFields();
      setSelectedFromWallet(null);
      setAmount("");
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
      onCancel={onClose}
      okText="Transfer"
      confirmLoading={loading}
      onOk={handleOk}
      destroyOnClose
    >

        
        
      <Form layout="vertical" form={form} initialValues={{ status: "Pending" }} className="flex flex-col ">
           {/* ============================ */}
        {/* Balance Cards */}
        {/* ============================ */}
  

<div className="md:col-span-2 flex flex-col md:flex-row gap-4 mt-4">
  {/* Current Balance */}
  <Card
    title="Current Balance"
    size="small"
    className="flex-1"
    headStyle={{ backgroundColor: "#f0fff4", color: "#065f46" }} // green
    bodyStyle={{ padding: "1rem", fontSize: "1.125rem", fontWeight: 600 ,backgroundColor: "#f0fff4", color: "#065f46" }}
  >
    {formatCurrency(selectedFromWallet?.balance) || formatCurrency(0)}
  </Card>

  {/* Transfer Amount */}
  <Card
   size="small"
    title="Transfer Amount"
    className="flex-1"
    headStyle={{ backgroundColor: "#eff6ff", color: "#1e40af" }} // blue
    bodyStyle={{ padding: "1rem", fontSize: "1.125rem", fontWeight: 600 , backgroundColor: "#eff6ff", color: "#1e40af"}}
  >
    {formatCurrency(amount) || formatCurrency(0)}
  </Card>

  {/* Remaining Balance */}
  <Card
   size="small"
    title="Remaining Balance"
    className="flex-1"
    headStyle={{ backgroundColor: "#fffbeb", color: "#b45309" }} // orange
    bodyStyle={{ padding: "1rem", fontSize: "1.125rem", fontWeight: 600,backgroundColor: "#fffbeb", color: "#b45309"  }}
  >
    {formatCurrency(remainingBalance) || formatCurrency(0)}
  </Card>
</div>
        <div className="flex flex-col justify-between gap-4">

        {/* From Wallet */}
        <Form.Item
        className="max-w-full"
          name="fromWallet"
          label={
              <span classList="text-red-400">
              From Wallet{" "}
              <Tooltip title="Select the source wallet for this transfer.">
                <InfoCircleOutlined />
              </Tooltip>
            </span>
          }
          rules={[{ required: true, message: "Please select a source wallet" }]}
          >
          <Select
          className="max-w-full"
          style={{width:"100%"}}
            placeholder="Select source wallet"
            onChange={(val) => {
                const wallet = wallets.find((w) => w.id === val);
                setSelectedFromWallet(wallet);
                setAmount("");
            }}
            aria-label="From Wallet"
            >
            {wallets
              .filter((w) => w.isChild)
              .map((w) => (
                <Option key={w.id} value={w.id}>
                  {w.name} ({w.currency}) - {formatCurrency(w.balance, w.currency)}
                  {w.parentName ? ` (Child of ${w.parentName})` : ""}
                </Option>
              ))}
          </Select>
        </Form.Item>

        {/* To Wallet */}
        <Form.Item

className="max-w-full"
          name="toWallet"
          
          label={
              <span > 
              To Wallet{" "}
              <Tooltip title="Select the destination wallet for this transfer.">
                <InfoCircleOutlined />
              </Tooltip>
            </span>
          }
          rules={[{ required: true, message: "Please select a destination wallet" }]}
          >
          <Select
          className="max-w-full"
             style={{width:"100%"}}
            placeholder="Select destination wallet"
            aria-label="To Wallet"
            >
            {wallets
              .filter((w) => w.isChild && w.id !== selectedFromWallet?.id)
              .map((w) => (
                <Option key={w.id} value={w.id}>
                  {w.name} ({w.currency}) - {formatCurrency(w.balance, w.currency)}
                  {w.parentName ? ` (Child of ${w.parentName})` : ""}
                </Option>
              ))}
          </Select>
        </Form.Item>

        {/* Status */}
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
          rules={[{ required: true, message: "Please select transfer status" }]}
        >
          <Select placeholder="Select status" aria-label="Transfer Status">
            <Option value="Pending">Pending</Option>
            <Option value="Approved">Approved</Option>
            <Option value="Rejected">Rejected</Option>
          </Select>
        </Form.Item>

            </div>

        {/* Amount */}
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
                if (parseFloat(value) <= 0) return Promise.reject(new Error("Enter a positive number"));
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-label="Transfer Amount"
          />
        </Form.Item>

        {/* Optional Note */}
        <Form.Item name="note" label="Note">
          <Input.TextArea placeholder="Optional note" aria-label="Transfer Note"  rows={1}/>
        </Form.Item>

     
      </Form>
    </Modal>
  );
};

export default TransferModal;