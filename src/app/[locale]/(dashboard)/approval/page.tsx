// @ts-nocheck
"use client";
// @ts-nocheck

import { useState, useMemo } from "react";
import {
  Table,
  Tag,
  Button,
  Space,
  Drawer,
  Form,
  Input,
  InputNumber,
  Typography,
  Popconfirm,
  Pagination,
} from "antd";
import { CommentOutlined } from "@ant-design/icons";
import CommentsSection from "./components/commintSetcions";

const { Paragraph } = Typography;

/* ---------------- MOCK DATA ---------------- */

const currentUser = { name: "Ahmad", role: "manager" }; // 'manager' یا 'requester'

const approvalsData = [
  {
    key: "A-001",
    type: "Purchase",
    requester: "Ahmad",
    amount: 1200,
    status: "Pending",
    createdAt: "2026-01-20",
    description: "Purchase of office supplies",
  },
  {
    key: "A-002",
    type: "Consumption",
    requester: "Zahid",
    amount: 450,
    status: "Approved",
    createdAt: "2026-01-18",
    description: "Monthly consumption report",
  },
];

const initialComments = [
  {
    id: "C1",
    approvalId: "A-001",
    author: "Manager",
    message: "Please verify invoice.",
    createdAt: "2026-01-20 10:30",
    parentId: null,
  },
];

/* ---------------- Editable Cell ---------------- */

const EditableCell = ({
  editing,
  dataIndex,
  title,
  inputType,
  record,
  children,
  ...restProps
}) => {
  let inputNode;
  switch (inputType) {
    case "number":
      inputNode = <InputNumber />;
      break;
    default:
      inputNode = <Input />;
  }

  return (
    <td {...restProps}>
      {editing ? (
        <Form.Item
          name={dataIndex}
          style={{ margin: 0 }}
          rules={[{ required: true, message: `Please input ${title}` }]}
        >
          {inputNode}
        </Form.Item>
      ) : (
        children
      )}
    </td>
  );
};

/* ---------------- PAGE ---------------- */

export default function ApprovalPage() {
  const [approvals, setApprovals] = useState(approvalsData);
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [comments, setComments] = useState(initialComments);
  const [auditLogs, setAuditLogs] = useState([]);
  const [form] = Form.useForm();
  const [editingKey, setEditingKey] = useState("");
  const [editablePermission, seteditablePermission] = useState(false);

  /* ---------------- Pagination (Standalone) ---------------- */

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const statusColor = {
    Pending: "default",
    Approved: "green",
    Rejected: "red",
  };

  const canApprove = (approval) =>
    approval.status === "Pending" && currentUser.role === "manager";

  const canEditRecord = (record) =>
    currentUser.role === "manager" ||
    (currentUser.role === "requester" &&
      record.requester === currentUser.name);

  const isEditing = (record) => record.key === editingKey;

  const edit = (record) => {
    form.setFieldsValue({ ...record });
    setEditingKey(record.key);
  };

  const cancel = () => setEditingKey("");

  const save = async (key) => {
    try {
      const row = await form.validateFields();
      const newData = [...approvals];
      const index = newData.findIndex((item) => key === item.key);
      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, { ...item, ...row });
        setApprovals(newData);
        setEditingKey("");
        addAuditLog(key, "Record edited");
      }
    } catch (err) {
      console.log("Validate Failed:", err);
    }
  };

  /* ---------------- Approve/Reject ---------------- */

  const handleApprove = (key) => {
    setApprovals((prev) =>
      prev.map((a) => (a.key === key ? { ...a, status: "Approved" } : a)),
    );
    addAuditLog(key, "Approved");
  };

  const handleReject = (key) => {
    setApprovals((prev) =>
      prev.map((a) => (a.key === key ? { ...a, status: "Rejected" } : a)),
    );
    addAuditLog(key, "Rejected");
  };

  /* ---------------- Audit Log ---------------- */

  const addAuditLog = (approvalKey, action) => {
    setAuditLogs((prev) => [
      ...prev,
      {
        approvalKey,
        user: currentUser.name,
        action,
        timestamp: new Date().toLocaleString(),
      },
    ]);
  };

  /* ---------------- Comments ---------------- */

  const handleAddComment = (message, parentId = null) => {
    if (!selectedApproval) return;
    const newC = {
      id: Date.now().toString(),
      approvalId: selectedApproval.key,
      author: currentUser.name,
      message,
      createdAt: new Date().toLocaleString(),
      parentId,
    };
    setComments((prev) => [...prev, newC]);
    addAuditLog(
      selectedApproval.key,
      parentId ? "Reply added" : "Comment added",
    );
  };

  /* ---------------- Pagination Data ---------------- */

  const approvalsAfterPagination = useMemo(() => {
    return approvals.slice((page - 1) * pageSize, page * pageSize);
  }, [approvals, page, pageSize]);

  /* ---------------- Table Columns ---------------- */

  const columns = [
    {
      title: "Type",
      dataIndex: "type",
      align: "center",
      editable: true,
      filters: [
        { text: "Purchase", value: "Purchase" },
        { text: "Consumption", value: "Consumption" },
      ],
      onFilter: (value, record) => record.type === value,
    },
    {
      title: "Requester",
      dataIndex: "requester",
      align: "center",
      editable: true,
      filters: [...new Set(approvals.map((a) => a.requester))].map((r) => ({
        text: r,
        value: r,
      })),
      onFilter: (value, record) => record.requester === value,
    },
    {
      title: "Amount",
      dataIndex: "amount",
      align: "center",
      editable: true,
      inputType: "number",
      filters: [
        { text: "< 500", value: "lt" },
        { text: "500 - 1000", value: "mid" },
        { text: "> 1000", value: "gt" },
      ],
      onFilter: (v, r) =>
        v === "lt"
          ? r.amount < 500
          : v === "mid"
          ? r.amount >= 500 && r.amount <= 1000
          : r.amount > 1000,
    },
    {
      title: "Status",
      dataIndex: "status",
      align: "center",
      filters: [
        { text: "Pending", value: "Pending" },
        { text: "Approved", value: "Approved" },
        { text: "Rejected", value: "Rejected" },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status) => <Tag color={statusColor[status]}>{status}</Tag>,
    },
    {
      title: "Created",
      dataIndex: "createdAt",
      align: "center",
      editable: true,
    },
    {
      title: "Description",
      dataIndex: "description",
      align: "center",
      editable: true,
      render: (text) => (
        <Paragraph style={{ fontSize: 10, textAlign: "center" }}>
          {text}
        </Paragraph>
      ),
    },
    {
      title: "Comments",
      align: "center",
      render: (_, record) => (
        <Button
          type="link"
          icon={<CommentOutlined />}
          onClick={() => setSelectedApproval(record)}
        >
          Open
        </Button>
      ),
    },
    {
      title: "Actions",
      align: "center",
      render: (_, record) => {
        return (
          <Space>
            {editablePermission ? (
              <>
                <Button
                  type="primary"
                  size="small"
                  disabled={!canApprove(record)}
                  onClick={() => handleApprove(record.key)}
                >
                  Approve
                </Button>
                <Button
                  danger
                  size="small"
                  disabled={!canApprove(record)}
                  onClick={() => handleReject(record.key)}
                >
                  Reject
                </Button>
              </>
            ) : (
              canEditRecord(record) &&
              (isEditing(record) ? (
                <span>
                  <Typography.Link
                    onClick={() => save(record.key)}
                    style={{ marginRight: 10 }}
                  >
                    Save
                  </Typography.Link>
                  <Popconfirm title="Cancel edit?" onConfirm={cancel}>
                    <a>Cancel</a>
                  </Popconfirm>
                </span>
              ) : (
                <Typography.Link
                  disabled={editingKey !== ""}
                  onClick={() => edit(record)}
                >
                  Edit
                </Typography.Link>
              ))
            )}
          </Space>
        );
      },
    },
  ];

  const mergedColumns = columns.map((col) => {
    if (!col.editable) return col;
    return {
      ...col,
      onCell: (record) => ({
        record,
        inputType: col.inputType || "text",
        dataIndex: col.dataIndex,
        title: col.title,
        editing: isEditing(record),
      }),
    };
  });

  return (
    <>
      <Form form={form} component={false}>
        <Table
          components={{ body: { cell: EditableCell } }}
          bordered
          dataSource={approvalsAfterPagination}
          columns={mergedColumns}
          rowClassName="editable-row"
          pagination={false}
          size="small"
        />
      </Form>

      <Pagination
        style={{ marginTop: 16, textAlign: "center" }}
        current={page}
        pageSize={pageSize}
        total={approvals.length}
        showSizeChanger
        pageSizeOptions={[10, 20, 50, 100, 500, 1000]}
        onChange={(p, ps) => {
          setPage(p);
          setPageSize(ps);
        }}
      />

      {selectedApproval && (
        <Drawer
          title={`Approval Details – ${selectedApproval.key}`}
          open
          onClose={() => setSelectedApproval(null)}
          size={750}
        >
          <h3>Comments</h3>
          <CommentsSection
            comments={comments.filter(
              (c) => c.approvalId === selectedApproval.key,
            )}
            currentUser={currentUser}
            status={selectedApproval.status}
            onAddComment={handleAddComment}
          />
        </Drawer>
      )}
    </>
  );
}
