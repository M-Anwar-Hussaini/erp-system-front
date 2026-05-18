// @ts-nocheck
"use client";
// @ts-nocheck
import {
  Button,
  Divider,
  Modal,
  Popover,
  Table,
  Form,
  Input,
  Checkbox,
  Space,
  Tag,
  Switch,
  Card,
  Typography,
  Tooltip,
} from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Info } from "lucide-react";
import React, { useEffect, useState } from "react";
import Add_new_role from "./roles_and_management/add_new_role";

const Role_and_permissions = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState(null);

    useEffect(() => {
        // fetch data from api
        const fetchData = async () => {
            setLoading(true);
        };
        setLoading(false);

        fetchData();
    }, [pagination.current, pagination.pageSize]);

    useEffect(() => {
        if (!isModalOpen) setEditingRole(null);
    }, [isModalOpen]);

    const [filters, setFilters] = useState({});
    const [sorter, setSorter] = useState({});

    // column
    const columns = [
        {
            align: "center",
            title: "Role Name",
            dataIndex: "role_name",
            key: "role_name",
        },
    ];


    // ui
    return (
        <div className="p-4">
            <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div>
                        <Typography.Title level={4} style={{ margin: 0 }}>Roles & Permissions</Typography.Title>
                        <Typography.Text type="secondary">Create and manage roles across application pages</Typography.Text>
                    </div>
                    <Popover title="Role & permissions" content="Use this page to create roles and set page-level permissions.">
                        <Info size={18} />
                    </Popover>
                </div>

                <div>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
                        Create new Role
                    </Button>
                </div>
            </header>
            <Divider style={{ margin: "12px 0" }} />

            <Card bordered={false} bodyStyle={{ padding: 12, background: "#fff", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
                <Table
                    size="small"
                    dataSource={data}
                    pagination={pagination}
                    columns={[
                        ...columns,
                        {
                            align: "left",
                            title: "Permissions",
                            dataIndex: "permissions",
                            key: "permissions",
                            render: (perms) => (
                                <div>
                                    {perms && perms.length ? (
                                        perms.map((p) => (
                                            <div key={p.page} style={{ marginBottom: 6 }}>
                                                <Typography.Text strong style={{ display: "inline-block", minWidth: 100 }}>{p.page}</Typography.Text>
                                                {p.permissions.map((x) => (
                                                    <Tag key={x} color={x === 'view' ? 'blue' : x === 'create' ? 'green' : x === 'edit' ? 'orange' : 'red'} style={{ marginInlineEnd: 6 }}>
                                                        {x}
                                                    </Tag>
                                                ))}
                                            </div>
                                        ))
                                    ) : (
                                        <Typography.Text type="secondary">No permissions</Typography.Text>
                                    )}
                                </div>
                            ),
                        },
                        {
                            align: "center",
                            title: "Actions",
                            dataIndex: "action",
                            key: "action",
                            render: (_, record) => (
                                <Space>
                                    <Tooltip title="Edit role">
                                        <Button size="small" type="default" icon={<EditOutlined />} onClick={() => { setEditingRole(record); setIsModalOpen(true); }} />
                                    </Tooltip>
                                    <Tooltip title={record.active === false ? "Enable" : "Disable"}>
                                        <Switch checked={record.active !== false} onChange={(checked) => setData((prev) => prev.map((r) => (r.key === record.key ? { ...r, active: checked } : r)))} />
                                    </Tooltip>
                                </Space>
                            ),
                        },
                    ]}
                />
            </Card>

            {/* create new role modal */}
            <Add_new_role
                isModalOpen={isModalOpen}
                setIsModalOpen={setIsModalOpen}
                setData={setData}
                setPagination={setPagination}
                editingRole={editingRole}
            />
        </div>
    );
}

export default Role_and_permissions;
