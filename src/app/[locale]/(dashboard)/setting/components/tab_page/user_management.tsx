// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useEffect, useState } from "react";
import {
  Form,
  Input,
  Button,
  Space,
  Table,
  Modal,
  Switch,
  message,
  Select,
  Tooltip,
  Popover,
} from "antd";
import {
  EyeInvisibleOutlined,
  EyeTwoTone,
  CopyOutlined,
  PlusOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "./services/userService";

// User management page
// Purpose:
// - List existing users
// - Create new user with username/password
// - Assign role/permissions
// - Edit or delete users
// Data is persisted to localStorage via the module service (demo)

const roleOptions = [
  { label: "Admin", value: "admin" },
  { label: "Manager", value: "manager" },
  { label: "User", value: "user" },
];

export default function UserManagement() {
  // UI state
  const [users, setUsers] = useState([]); // list of users
  const [loading, setLoading] = useState(true); // loading state for list
  const [modalOpen, setModalOpen] = useState(false); // create/edit modal
  const [editing, setEditing] = useState(null); // user being edited

  // Form instance
  const [form] = Form.useForm();

  // Load users on mount
  useEffect(() => {
    refresh();
  }, []);

  const refresh = async () => {
    setLoading(true);
    const data = await getUsers();
    setUsers(data);
    setLoading(false);
  };

  // Open modal to create a new user
  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  // Open modal to edit existing user
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      fullName: record.fullName,
      username: record.username,
      role: record.role,
      active: record.active,
    });
    setModalOpen(true);
  };

  // Generate a simple random password (demo)
  const genPassword = () => {
    const pw = Math.random().toString(36).slice(2, 10);
    form.setFieldsValue({ password: pw, confirmPassword: pw });
    message.info("رمز جدید ساخته شد");
  };

  // Create or update handler
  const onFinish = async (values) => {
    try {
      if (editing) {
        await updateUser(editing.id, {
          fullName: values.fullName,
          // Only update password if provided
          ...(values.password ? { password: values.password } : {}),
          role: values.role,
          active: !!values.active,
        });
        message.success("کاربر به‌روزرسانی شد");
      } else {
        await createUser({
          fullName: values.fullName,
          username: values.username,
          password: values.password,
          role: values.role,
          active: !!values.active,
        });
        message.success("کاربر ساخته شد");
      }
      setModalOpen(false);
      refresh();
    } catch (err) {
      message.error(err.message || "خطا در ذخیره‌سازی");
    }
  };

  // Delete user with confirmation
  const confirmDelete = async (id) => {
    await deleteUser(id);
    message.success("کاربر حذف شد");
    refresh();
  };

  const columns = [
    { title: "نام کامل", dataIndex: "fullName", key: "fullName" },
    { title: "ایمیل", dataIndex: "email", key: "email" },
    { title: "تلفن", dataIndex: "phone", key: "phone" },
    { title: "نام کاربری", dataIndex: "username", key: "username" },
    { title: "نقش", dataIndex: "role", key: "role" },
    {
      title: "فعال",
      dataIndex: "active",
      key: "active",
      render: (v) => (v ? "بله" : "خیر"),
    },
    {
      title: "عملیات",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button onClick={() => openEdit(record)}>ویرایش</Button>
          <Tooltip
            title={record.active ? "غیرفعال کردن کاربر" : "فعال کردن کاربر"}
          >
            <Switch
              checked={!!record.active}
              onChange={async (checked) => {
                try {
                  await updateUser(record.id, { active: !!checked });
                  message.success(
                    checked ? "کاربر فعال شد" : "کاربر غیرفعال شد",
                  );
                  refresh();
                } catch (e) {
                  message.error("عملیات ناموفق بود");
                }
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-medium">مدیریت کاربران</h2>
          <Tooltip
            title={
              <span>
                صفحه مدیریت کاربران — ساخت/ویرایش کاربران، تنظیم نقش‌ها و
                غیرفعال‌سازی. دنبال استاندارد «کمترین دسترسی» و رمزهای قوی
                باشید.
              </span>
            }
          >
            <InfoCircleOutlined style={{ color: "#1890ff" }} />
          </Tooltip>
        </div>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            کاربر جدید
          </Button>
        </Space>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={loading}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        title={editing ? "ویرایش کاربر" : "ساخت کاربر جدید"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={onFinish}
          initialValues={{ role: "user", active: true }}
        >
          <Form.Item
            name="fullName"
            label="نام کامل"
            rules={[{ required: true, message: "نام ضروری است" }]}
          >
            <Input placeholder="مثال: علی رضایی" />
          </Form.Item>

          <Form.Item
            name="username"
            label="نام کاربری"
            rules={[
              { required: !editing, message: "نام کاربری ضروری است" },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  // ensure username is unique when creating
                  const exists = users.some(
                    (u) =>
                      u.username === value && (!editing || u.id !== editing.id),
                  );
                  return exists
                    ? Promise.reject(new Error("نام کاربری در حال استفاده است"))
                    : Promise.resolve();
                },
              },
            ]}
          >
            <Input disabled={!!editing} placeholder="نام کاربری منحصر به فرد" />
          </Form.Item>

          <Form.Item
            label="رمز عبور (در صورت نیاز)"
            style={{ marginBottom: 0 }}
          >
            <Space align="start">
              <Form.Item
                name="password"
                noStyle
                rules={[{ min: 6, message: "حداقل 6 کاراکتر" }]}
              >
                <Input.Password
                  placeholder={
                    editing ? "برای تغییر رمز وارد کنید" : "رمز عبور"
                  }
                  iconRender={(visible) =>
                    visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                  }
                />
              </Form.Item>
              <Button onClick={genPassword}>ساخت رمز</Button>
              <Tooltip title="کپی رمز (درصورتی که ساخته‌اید)">
                <Button
                  icon={<CopyOutlined />}
                  onClick={async () => {
                    const pw = form.getFieldValue("password");
                    if (!pw) return message.error("رمزی برای کپی وجود ندارد");
                    try {
                      await navigator.clipboard.writeText(pw);
                      message.success("رمز کپی شد");
                    } catch {
                      message.error("کپی انجام نشد");
                    }
                  }}
                />
              </Tooltip>
            </Space>
          </Form.Item>

          <Form.Item name="email" label="ایمیل" rules={[{ type: "email" }]}>
            <Input placeholder="user@example.com" />
          </Form.Item>

          <Form.Item name="phone" label="تلفن">
            <Input placeholder="+93700xxxxxxx" />
          </Form.Item>

          <Form.Item name="role" label="نقش" rules={[{ required: true }]}>
            <Select options={roleOptions} />
          </Form.Item>

       


          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                ذخیره
              </Button>
              <Button onClick={() => setModalOpen(false)}>لغو</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
