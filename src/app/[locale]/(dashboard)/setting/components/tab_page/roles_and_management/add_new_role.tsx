// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useMemo, useEffect } from "react";
import { Modal, Table, Transfer, Form, Input, Checkbox, Space } from "antd";

const pages = [
  { key: "production", title: "production" },
  { key: "sell", title: "sell" },
  { key: "buy", title: "buy" },
  { key: "suppliers", title: "suppliers" },
  { key: "customers", title: "customers" },
  { key: "expense", title: "expense" },
  { key: "stock", title: "stock" },
  { key: "staff", title: "staff" },
  { key: "branches", title: "branches" },
  { key: "wallet", title: "wallet" },
  { key: "shareholders", title: "shareholders" },
  { key: "fixedAsset", title: "fixed asset" },
  { key: "journalEntries", title: "journalEntries" },
];

const permissionOptions = [
  { key: "view", label: "مشاهده" },
  { key: "create", label: "ایجاد" },
  { key: "edit", label: "ویرایش" },
  { key: "delete", label: "حذف" },
];

const Add_new_role = ({
  isModalOpen,
  setIsModalOpen,
  setData = () => {},
  setPagination = () => {},
  editingRole = null,
}) => {
  const [form] = Form.useForm();
  // single source of truth: permissionsByKey -> { pageKey: ['view','edit'] }
  const [permissionsByKey, setPermissionsByKey] = useState({});

  const dataSource = useMemo(
    () => pages.map((p) => ({ key: p.key, title: p.title })),
    [],
  );

  // targetKeys is managed separately: only update on transfer actions
  const [targetKeys, setTargetKeys] = useState([]);

  // initialize form and state when editingRole or modal opens
  useEffect(() => {
    if (isModalOpen && editingRole) {
      form.setFieldsValue({
        role_name: editingRole.role_name,
        description: editingRole.description,
      });
      const map = {};
      (editingRole.permissions || []).forEach((p) => {
        map[p.page] = p.permissions;
      });
      setPermissionsByKey(map);
      setTargetKeys((editingRole.permissions || []).map((p) => p.page));
    }
    if (!isModalOpen && !editingRole) {
      form.resetFields();
      setPermissionsByKey({});
      setTargetKeys([]);
    }
  }, [editingRole, isModalOpen, form]);

  const handleTransferChange = (nextTargetKeys, direction, moveKeys) => {
    // always update the transfer's keys
    setTargetKeys(nextTargetKeys);

    // when moved to right, ensure default 'view' permission if none set
    if (direction === "right") {
      setPermissionsByKey((prev) => {
        const next = { ...prev };
        moveKeys.forEach((k) => {
          if (!next[k] || next[k].length === 0) next[k] = ["view"];
        });
        return next;
      });
    }

    // when moved to left (removed), clear permissions for moved keys
    if (direction === "left") {
      setPermissionsByKey((prev) => {
        const next = { ...prev };
        moveKeys.forEach((k) => delete next[k]);
        return next;
      });
    }
  };

  // TableTransfer component (AntD Transfer + Table)
  const TableTransfer = ({ leftColumns, rightColumns, ...restProps }) => (
    <div className="role-transfer-wrapper">
      <Transfer
        dataSource={dataSource}
        targetKeys={targetKeys}
        {...restProps}
        showSelectAll={true}
      >
        {({
          direction,
          filteredItems,
          onItemSelect,
          onItemSelectAll,
          selectedKeys: listSelectedKeys,
          disabled: listDisabled,
        }) => {
          const columns = direction === "left" ? leftColumns : rightColumns;
          const rowSelection = {
            getCheckboxProps: () => ({ disabled: listDisabled }),
            onChange(selectedRowKeys) {
              onItemSelectAll(selectedRowKeys, "replace");
            },
            selectedRowKeys: listSelectedKeys,
          };
          return (
            <Table
              rowSelection={rowSelection}
              columns={columns}
              dataSource={filteredItems}
              size="small"
              pagination={false}
              rowKey="key"
              onRow={({ key, disabled: itemDisabled }) => ({
                onClick: () => {
                  if (itemDisabled || listDisabled) return;
                  onItemSelect(key, !listSelectedKeys.includes(key));
                },
              })}
            />
          );
        }}
      </Transfer>

      <style>{`
        .role-transfer-wrapper .ant-transfer {
          display: flex;
          gap: 12px;
          align-items: flex-start;
        }
        /* default both lists flexible, but make left list smaller */ 
        .role-transfer-wrapper .ant-transfer-list {
          flex: 1 1 320px;
          min-width: 240px;
        }
        /* left list (source) smaller width */ 
        .role-transfer-wrapper .ant-transfer-list:first-of-type {
          flex: 0 0 260px;
          max-width: 260px;
        }
        /* right list grows */ 
        .role-transfer-wrapper .ant-transfer-list:last-of-type {
          flex: 1 1 auto;
          min-width: 240px;
        }
        @media (max-width: 760px) {
          .role-transfer-wrapper .ant-transfer {
            flex-direction: column;
          }
          .role-transfer-wrapper .ant-transfer-list {
            width: 100% !important;
            max-width: none !important;
          }
        }
      `}</style>
    </div>
  );

  const leftColumns = [{ dataIndex: "title", title: "صفحه", align: "center" }];

  const rightColumns = [
    { dataIndex: "title", title: "صفحه" },
    {
      dataIndex: "key",
      title: "اعطا شده",
      render: (key) => {
        const checked = permissionsByKey[key] || [];
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <Space size="small">
              {permissionOptions.map((opt) => (
                <Checkbox
                  key={opt.key}
                  checked={checked.includes(opt.key)}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    e.stopPropagation();
                    setPermissionsByKey((prev) => {
                      const next = { ...prev };
                      const set = new Set(next[key] || []);
                      if (e.target.checked) set.add(opt.key);
                      else set.delete(opt.key);
                      const arr = Array.from(set);
                      if (arr.length) next[key] = arr;
                      else delete next[key];
                      return next;
                    });
                  }}
                >
                  {opt.label}
                </Checkbox>
              ))}
            </Space>
          </div>
        );
      },
    },
  ];

  const onFinish = (values) => {
    // Only include pages that are in targetKeys (i.e., explicitly transferred to the right)
    const permissions = targetKeys.map((pageKey) => ({
      page: pageKey,
      permissions: permissionsByKey[pageKey] || ["view"],
    }));

    if (editingRole) {
      const updatedRole = {
        ...editingRole,
        role_name: values.role_name,
        description: values.description,
        permissions,
      };
      setData((prev) =>
        prev.map((r) => (r.key === editingRole.key ? updatedRole : r)),
      );
    } else {
      const newRole = {
        key: Date.now(),
        role_name: values.role_name,
        description: values.description,
        action: "-",
        permissions,
        active: true,
      };
      setData((prev) => [newRole, ...prev]);
      setPagination((prev) => ({ ...prev, total: (prev?.total || 0) + 1 }));
    }

    setIsModalOpen(false);
    form.resetFields();
    setPermissionsByKey({});
    setTargetKeys([]);
  };

  return (
    <Modal
      title={editingRole ? "ویرایش نقش" : "ایجاد نقش جدید"}
      open={isModalOpen}
      onCancel={() => {
        setIsModalOpen(false);
        form.resetFields();
        setPermissionsByKey({});
        setTargetKeys([]);
      }}
      onOk={() => form.submit()}
      okText={editingRole ? "ذخیره" : "ایجاد"}
      width={1200}
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="role_name"
          label="نام نقش"
          rules={[{ required: true, message: "نام نقش را وارد کنید" }]}
        >
          <Input placeholder="مثلاً مدیر" />
        </Form.Item>

        <Form.Item label="مجوزهای صفحات">
          <TableTransfer
            dataSource={dataSource}
            onChange={handleTransferChange}
            leftColumns={leftColumns}
            rightColumns={rightColumns}
            render={(item) => item.title}
            filterOption={(input, item) =>
              item.title.toLowerCase().includes(input.toLowerCase())
            }
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default Add_new_role;
