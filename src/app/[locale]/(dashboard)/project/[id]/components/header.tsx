// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState } from "react";
import {
  Button,
  Divider,
  message,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Dropdown,
  Tag,
  Switch,
} from "antd";
import {
  EditOutlined,
  PlusOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { updateProject, deleteProject } from "../../services/projectService";
import { CiMenuFries } from "react-icons/ci";

// Header for a single project profile page.
// - Displays project name, status tag and summary (contract/paid/remaining).
// - Provides actions: Back, Add Transaction, Edit, .
// - Uses modals to edit project and add a transaction.
// - Calls `updateProject`  from projectService and invokes callbacks.
/**
 *
 *
 * @param {object} project - all project details fetch from parent
 */
const Header = ({ project = {}, onUpdated, onDeleted }) => {
  const router = useRouter();

  const [editOpen, setEditOpen] = useState(false);
  const [trxOpen, setTrxOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [project_status, setproject_status] = useState(true);

  // Helper: format numbers to Persian locale for display
  const formatCurrency = (v) => {
    const n = typeof v === "number" ? v : Number(v || 0);
    try {
      return new Intl.NumberFormat("fa-IR").format(n);
    } catch (e) {
      return n.toLocaleString();
    }
  };

  useEffect(() => {
    // derive boolean enabled/disabled from project.status
    const s = String(project?.status ?? "").toLowerCase();
    const enabled = ![
      "cancel",
      "canceled",
      "cancelled",
      "کنسل",
      "کنسل شده",
    ].some((k) => s.includes(k));
    setproject_status(Boolean(enabled));
  }, [project?.status]);

  // Helper: map status to label + color
  const statusInfo = (s) => {
    const str = String(s ?? "").toLowerCase();
    if (
      ["finished", "completed", "done", "تمام شده", "تمام", "complete"].some(
        (k) => str.includes(k),
      )
    )
      return { label: "تمام شده", color: "green" };
    if (
      ["cancel", "canceled", "cancelled", "کنسل", "کنسل شده"].some((k) =>
        str.includes(k),
      )
    )
      return { label: "کنسل شده", color: "red" };
    return { label: "در حال کار", color: "blue" };
  };

  // Edit project handler - calls service then notifies parent
  const handleEditFinish = async (values) => {
    setLoading(true);
    const id = project?.id ?? project?._id;
    const payload = {
      ...values,
    };
    try {
      const res = await updateProject(id, payload, { mock: true });
      message.success("پروژه با موفقیت بروزرسانی شد");
      setEditOpen(false);
      if (onUpdated) onUpdated(res || { ...project, ...payload });
    } catch (err) {
      message.error(err?.message || "خطا در بروزرسانی پروژه");
    } finally {
      setLoading(false);
    }
  };

  // Add a simple transaction by increasing paidAmount and recalculating progress
  const handleAddTransaction = async (values) => {
    setLoading(true);
    const id = project?.id ?? project?._id;
    const addAmount = Number(values?.amount || 0);
    const newPaid = Number(project?.paidAmount || 0) + addAmount;
    const contract = Number(project?.contractAmount || 0);
    const newProgress = contract
      ? Math.round((newPaid / contract) * 100)
      : Number(project?.progress || 0);

    const payload = {
      paidAmount: newPaid,
      progress: newProgress,
    };

    try {
      const res = await updateProject(id, payload, { mock: true });
      message.success("تراکنش با موفقیت ثبت شد");
      setTrxOpen(false);
      if (onUpdated) onUpdated(res || { ...project, ...payload });
    } catch (err) {
      message.error(err?.message || "خطا در ثبت تراکنش");
    } finally {
      setLoading(false);
    }
  };

  // Delete project
  const handleDelete = async () => {
    setLoading(true);
    const id = project?.id ?? project?._id;
    try {
      await deleteProject(id, { mock: true });
      message.success("پروژه حذف شد");
      if (onDeleted) onDeleted(id);
      router.push("/project");
    } catch (err) {
      message.error(err?.message || "خطا در حذف پروژه");
    } finally {
      setLoading(false);
    }
  };

  // Handle clicks from the action menu (triggered by the ":" button)
  const handleMenuClick = ({ key }) => {
    if (key === "add") {
      setTrxOpen(true);
    } else if (key === "edit") {
      setEditOpen(true);
    }
  };

  // Toggle project active state using Antd Switch inside the menu
  const handleToggleActive = async (checked) => {
    setLoading(true);
    const id = project?.id ?? project?._id;
    const newStatus = checked ? "در حال کار" : "کنسل شده";
    try {
      const res = await updateProject(
        id,
        { status: newStatus },
        { mock: true },
      );
      message.success(checked ? "پروژه فعال شد" : "پروژه غیرفعال شد");
      setproject_status(Boolean(checked));
      if (onUpdated) onUpdated(res || { ...project, status: newStatus });
    } catch (err) {
      message.error(err?.message || "خطا در بروزرسانی وضعیت پروژه");
    } finally {
      setLoading(false);
    }
  };

  // Menu items for the dropdown triggered by ":" (colon) — labels centered
  const actionItems = [
    {
      key: "add",
      label: (
        <div
          style={{
            width: 160,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span>افزودن تراکنش</span>
        </div>
      ),
    },
    {
      key: "edit",
      label: (
        <div
          style={{
            width: 160,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span>ویرایش</span>
        </div>
      ),
    },
    {
      key: "add_expense",
      label: (
        <div
          style={{
            width: 160,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 8,
          }}
        >
    
          <span>افزودن مصرف</span>
        </div>
      ),
    },
    {
      key: "toggle",
      label: (
        <div
          style={{
            width: 160,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Switch checked={project_status} onChange={handleToggleActive} />
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="p-4 flex justify-between items-center mt-4">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <div>
              <div className="mt-2 flex items-start gap-4 flex-col">
                <h1 className="text-xl font-bold">
                  {project?.name || "پروژه"} |{" "}
                  <Tag color={statusInfo(project?.status).color}>
                    {statusInfo(project?.status).label}
                  </Tag>
                </h1>
                <h2>Project type: <Tag color={"blue"} variant="solid">
                Type A
                </Tag></h2>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 items-end">
          <Dropdown
            menu={{ items: actionItems, onClick: handleMenuClick }}
            trigger={["click"]}
          >
              <CiMenuFries  size={22} className="hover:bg-gray-100 border rounded-sm w-8 h-8  p-1 border-slate-200 cursor-pointer"/>
         
          </Dropdown>
        </div>
      </div>

      <Divider />

      <Modal
        title="ویرایش پروژه"
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        footer={null}
      >
        <Form
          layout="vertical"
          initialValues={{
            name: project?.name,
            contractAmount: project?.contractAmount,
            paidAmount: project?.paidAmount,
            status: project?.status,
          }}
          onFinish={handleEditFinish}
        >
          <Form.Item
            name="name"
            label="نام پروژه"
            rules={[{ required: true, message: "نام را وارد کنید" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="contractAmount" label="مبلغ قرارداد">
            <InputNumber style={{ width: "100%" }} min={0} />
          </Form.Item>

          <Form.Item name="paidAmount" label="مبلغ پرداخت‌شده">
            <InputNumber style={{ width: "100%" }} min={0} />
          </Form.Item>

          <Form.Item name="status" label="وضعیت">
            <Select
              options={[
                { value: "در حال کار", label: "در حال کار" },
                { value: "تمام شده", label: "تمام شده" },
                { value: "کنسل شده", label: "کنسل شده" },
              ]}
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              ذخیره
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="افزودن تراکنش"
        open={trxOpen}
        onCancel={() => setTrxOpen(false)}
        footer={null}
      >
        <Form layout="vertical" onFinish={handleAddTransaction}>
          <Form.Item
            name="amount"
            label="مبلغ"
            rules={[{ required: true, message: "مبلغ را وارد کنید" }]}
          >
            <InputNumber style={{ width: "100%" }} min={0} />
          </Form.Item>
          <Form.Item name="note" label="توضیحات">
            <Input />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              افزودن
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Header;
