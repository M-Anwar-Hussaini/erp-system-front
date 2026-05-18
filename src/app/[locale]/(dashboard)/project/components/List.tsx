// @ts-nocheck
/**@callback
 *
 *
 */

"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  Tabs,
  Table,
  Progress,
  Tag,
  Button,
  Tooltip,
  Alert,
  Space,
  Input,
} from "antd";
import { InfoCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { getProjects } from "../services/projectService";

// List component: displays projects and supervises in Tabs.
// Each tab contains a Table with columns:
// Name, Contract Amount, Paid Amount, Remaining Amount, Progress (% with bar), Status, Profile action
// Uses Ant Design components, Persian tooltips, loading and error states.
const List = ({ projects: projectsProp = null }) => {
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // If parent passes `projects` prop, use it instead of fetching.
    if (projectsProp && Array.isArray(projectsProp)) {
      setLoading(true);
      try {
        const mapped = projectsProp.map((it, idx) => mapToRow(it, idx));
        setProjects(mapped);
      } catch (err) {
        setError(err.message || String(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    const fetch = async () => {
      setLoading(true);
      try {
        const res = await getProjects("", { mock: true });
        // service may return array or { data: [] }
        const list = Array.isArray(res) ? res : (res?.data ?? res?.items ?? []);
        const mapped = list.map((it, idx) => mapToRow(it, idx));
        setProjects(mapped);
      } catch (err) {
        setError(err.message || String(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [projectsProp]);

  // Map raw item into UI row with fallback fields
  /**
   * [Description]
   *
   * @param {opject} item -
   * @param {any} idx - [Description]
   */
  function mapToRow(item, idx) {
    const contractAmount = Number(
      item?.contractAmount ?? item?.contract_value ?? item?.amount ?? 0,
    );
    const paidAmount = Number(
      item?.paidAmount ?? item?.paid ?? item?.paid_value ?? 0,
    );
    const remaining = contractAmount - paidAmount;
    const progress = Number(
      item?.progress ??
        (contractAmount ? Math.round((paidAmount / contractAmount) * 100) : 0),
    );
    const status = item?.status ?? item?.state ?? "";
    const id = item?.id ?? item?._id ?? idx;
    return {
      key: id,
      id,
      name: item?.name ?? item?.title ?? "—",
      contractAmount,
      paidAmount,
      remaining,
      progress: Math.max(0, Math.min(100, Number(progress) || 0)),
      status,
      raw: item,
    };
  }

  // Helpers
  /**
   * @description format a number as currency in persian locale, with fallback for non-numeric values
   *
   * @param {number} v - the value to format as currency
   * @returns {string} - formatted currency string in Persian locale
   */
  const formatCurrency = (v) => {
    const n = typeof v === "number" ? v : Number(v || 0);
    try {
      return new Intl.NumberFormat("fa-IR").format(n);
    } catch (e) {
      return n.toLocaleString();
    }
  };

  /**
   * @description check if a project is finished based on its status
   *
   * @param {string} status - the status of the project
   * @returns {boolean} - true if the project is finished, false otherwise
   */
  const isFinished = (status) => {
    if (!status) return false;
    const s = String(status).toLowerCase();
    return [
      "finished",
      "completed",
      "done",
      "تمام شده",
      "تمام",
      "complete",
    ].some((k) => s.includes(k));
  };

  const isSupervise = (raw) => {
    if (!raw) return false;
    return Boolean(
      raw.isSupervise ||
      raw.supervise ||
      raw.type === "supervise" ||
      raw.category === "supervise" ||
      raw.role === "supervise",
    );
  };

  const getStatusInfo = (status) => {
    if (isFinished(status)) return { label: "تمام شده", color: "green" };
    const s = String(status ?? "").toLowerCase();
    if (
      ["cancel", "canceled", "cancelled", "کنسل", "کنسل شده"].some((k) =>
        s.includes(k),
      )
    )
      return { label: "کنسل شده", color: "red" };
    return { label: "در حال کار", color: "blue" };
  };

  const openProfile = (record) => {
    if (!record?.id) return;
    router.push(`/project/${record.id}`);
  };

  // Search states and helpers for column-level search on `name`
  const [searchText, setSearchText] = useState("");
  const [searchedColumn, setSearchedColumn] = useState("");
  const searchInput = useRef(null);

  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm();
    setSearchText(selectedKeys[0] || "");
    setSearchedColumn(dataIndex);
  };

  const handleReset = (clearFilters) => {
    clearFilters();
    setSearchText("");
  };

  const getColumnSearchProps = (dataIndex) => ({
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
    }) => (
      <div style={{ padding: 8 }}>
        <Input
          ref={searchInput}
          placeholder={`جستجوی ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={(e) =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
          style={{ width: 188, marginBottom: 8, display: "block" }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
            icon={<SearchOutlined />}
            size="small"
          >
            جستجو
          </Button>
          <Button onClick={() => handleReset(clearFilters)} size="small">
            پاکسازی
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => {
              confirm({ closeDropdown: false });
              setSearchText(selectedKeys[0] || "");
              setSearchedColumn(dataIndex);
            }}
          >
            فیلتر
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered) => (
      <SearchOutlined style={{ color: filtered ? "#1890ff" : undefined }} />
    ),
    onFilter: (value, record) =>
      record[dataIndex]
        ? record[dataIndex]
            .toString()
            .toLowerCase()
            .includes(value.toLowerCase())
        : false,
    onFilterDropdownOpenChange: (visible) => {
      if (visible) setTimeout(() => searchInput.current?.select(), 100);
    },
  });

  const headerWithTip = (title, tip) => (
    <span>
      {title}{" "}
      <Tooltip title={tip}>
        <InfoCircleOutlined />
      </Tooltip>
    </span>
  );

  const columns = [
    {
      align: "center",
      title: headerWithTip("نام پروژه", "عنوان یا نام پروژه"),
      dataIndex: "name",
      key: "name",
      ...getColumnSearchProps("name"),
      render: (text, record) => (
        <Space align="center">
          <a
            style={{ fontWeight: 600, cursor: "pointer" }}
            onClick={() => openProfile(record)}
          >
            {text}
          </a>
        </Space>
      ),
    },
    {
      align: "center",
      title: headerWithTip("مقدار قرارداد شده", "مبلغ کل قرارداد"),
      dataIndex: "contractAmount",
      key: "contractAmount",
      render: (v) => formatCurrency(v),
      align: "right",
    },
    {
      align: "center",
      title: headerWithTip("مقدار پرداخت شده", "جمع مبالغ پرداخت‌شده تاکنون"),
      dataIndex: "paidAmount",
      key: "paidAmount",
      render: (v) => formatCurrency(v),
      align: "right",
    },
    {
      align: "center",
      title: headerWithTip(
        "مقدار باقی‌مانده",
        "مابه‌التفاوت قرارداد و پرداخت‌شده",
      ),
      dataIndex: "remaining",
      key: "remaining",
      render: (v) => formatCurrency(v),
      align: "right",
    },
    {
      align: "center",
      title: headerWithTip("درصد پیشرفت", "نسبت انجام کار (نوار پروگرس)"),
      dataIndex: "progress",
      key: "progress",
      render: (v) => <Progress percent={v} size="small" />,
      width: 160,
    },
    {
      align: "center",
      title: headerWithTip(
        "وضعیت",
        "حالت پروژه: تمام شده / در حال کار / کنسل شده",
      ),
      dataIndex: "status",
      key: "status",
      render: (s) => {
        const info = getStatusInfo(s);
        return <Tag color={info.color}>{info.label}</Tag>;
      },
      width: 140,
    },
    {
      align: "center",
      title: headerWithTip(
        "عملیات",
        "پروفایل پروژه و مشاهده جزئیات بیشتر در صورت وجود",
      ),
      dataIndex: "profile",
      key: "profile",
      render: (s, r) => {
        return (
          <Space>
            <Tooltip title="مشاهده جزئیات">
              <Button type="link" onClick={() => openProfile(r)}>
                جزئیات
              </Button>
            </Tooltip>
          </Space>
        );
      },
      width: 140,
    },
  ];

  const all = projects;
  const supervises = projects.filter((p) => isSupervise(p.raw));
  const projectsOnly = projects.filter((p) => !isSupervise(p.raw));
  const completedProjects = projectsOnly.filter((p) => isFinished(p.status));
  const incompleteProjects = projectsOnly.filter((p) => !isFinished(p.status));
  const incompleteSupervises = supervises.filter((p) => !isFinished(p.status));
  const completedSupervises = supervises.filter((p) => isFinished(p.status));

  if (error)
    return <Alert message="خطا" description={error} type="error" showIcon />;

  const tabs = [
    {
      key: "all",
      label: "همه",
      children: (
        <Table
          size="small"
          bordered
          columns={columns}
          dataSource={all}
          loading={loading}
          rowKey="id"
        />
      ),
    },
    {
      key: "completedProjects",
      label: "پروژه‌های تکمیل‌شده",
      children: (
        <Table
          size="small"
          bordered
          columns={columns}
          dataSource={completedProjects}
          loading={loading}
          rowKey="id"
        />
      ),
    },
    {
      key: "incompleteProjects",
      label: "پروژه‌های ناتمام",
      children: (
        <Table
          size="small"
          bordered
          columns={columns}
          dataSource={incompleteProjects}
          loading={loading}
          rowKey="id"
        />
      ),
    },
    {
      key: "supervises",
      label: "نظارت‌ها",
      children: (
        <Table
          size="small"
          bordered
          columns={columns}
          dataSource={supervises}
          loading={loading}
          rowKey="id"
        />
      ),
    },
    {
      key: "incompleteSupervises",
      label: "نظارت‌های ناتمام",
      children: (
        <Table
          size="small"
          bordered
          columns={columns}
          dataSource={incompleteSupervises}
          loading={loading}
          rowKey="id"
        />
      ),
    },
    {
      key: "completedSupervises",
      label: "نظارت‌های تمام‌شده",
      children: (
        <Table
          size="small"
          bordered
          columns={columns}
          dataSource={completedSupervises}
          loading={loading}
          rowKey="id"
        />
      ),
    },
  ];

  return (
    <div>
      <Tabs type="card" defaultActiveKey="all" items={tabs} />
    </div>
  );
};

export default List;
