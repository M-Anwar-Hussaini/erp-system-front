// @ts-nocheck
// جدول حرفه‌ای سهام‌داران با داده تستی و آماده اتصال به بک‌اند
import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Space,
  Tooltip,
  Tag,
  Typography,
  Popover,
  Popconfirm,
  Input,
  Select,
  Switch,
  Divider,
} from "antd";
import {
  PlusOutlined,
  DollarCircleOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  InfoCircleOutlined,
  MoreOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";
const { Text } = Typography;

// داده تستی (برای تست UI، بعداً با API جایگزین می‌شود)
const mockShareholders = [
  {
    id: 1,
    name: "علی رضایی",
    share: 30,
    profit: 8000000,
    drawings: 2000000,
    capital: 50000000,
    joinDate: "1402/01/15",
    nationalId: "1234567890",
    mobile: "09120000001",
    status: "فعال",
    notes: "عضو هیئت مدیره",
  },
  {
    id: 2,
    name: "رضا محمدی",
    share: 50,
    profit: 12000000,
    drawings: 4000000,
    capital: 80000000,
    joinDate: "1401/11/10",
    nationalId: "2345678901",
    mobile: "09120000002",
    status: "غیرفعال",
    notes: "",
  },
  {
    id: 3,
    name: "سارا احمدی",
    share: 20,
    profit: 6000000,
    drawings: 1000000,
    capital: 30000000,
    joinDate: "1403/02/01",
    nationalId: "3456789012",
    mobile: "09120000003",
    status: "فعال",
    notes: "بدون حق امضا",
  },
];

// اگر به بک‌اند وصل شدی:
// ۱. prop به نام shareholders بده و useEffect و mock را حذف کن
// ۲. یا اینجا fetch کن و مقدار را set کن

const ShareholderTable = ({
  shareholders,
  onPayProfit,
  onWithdraw,
  onAddCapital,
  onShowDetails,
}) => {
  // state داخلی برای داده تستی یا داده واقعی
  const [data, setData] = useState([]);
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  // Use Next.js App Router navigation hook
  const router = useRouter();

  useEffect(() => {
    // اگر prop داده شد از آن استفاده کن، وگرنه mock
    setData(
      Array.isArray(shareholders) && shareholders.length
        ? shareholders
        : mockShareholders,
    );
  }, [shareholders]);

  // فیلترهای حرفه‌ای
  const [searchName, setSearchName] = useState("");
  const [statusFilter, setStatusFilter] = useState(undefined);

  // فیلتر داده‌ها
  const filteredData = data.filter((item) => {
    const nameMatch = item.name.includes(searchName);
    const statusMatch = statusFilter ? item.status === statusFilter : true;
    return nameMatch && statusMatch;
  });

  // ستون‌های حرفه‌ای با فیلتر و عملیات پیشرفته
  const columns = [
    {
      title: "نام",
      dataIndex: "name",
      key: "name",
      fixed: "left",
      filterDropdown: () => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="جستجو نام..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            style={{ width: 150, marginBottom: 8, display: "block" }}
          />
        </div>
      ),
      filterIcon: (filtered) => (
        <SearchOutlined style={{ color: searchName ? "#1890ff" : undefined }} />
      ), // آیکون جستجو
    },
    {
      title: "وضعیت",
      dataIndex: "status",
      key: "status",
      align: "center",
      filters: [
        { text: "فعال", value: "فعال" },
        { text: "غیرفعال", value: "غیرفعال" },
      ],
      filteredValue: statusFilter ? [statusFilter] : null,
      onFilter: (value, record) => record.status === value,
      render: (v) =>
        v === "فعال" ? (
          <Tag color="green">فعال</Tag>
        ) : (
          <Tag color="red">غیرفعال</Tag>
        ),
    },
    {
      title: "سهم (%)",
      dataIndex: "share",
      key: "share",
      align: "center",
      sorter: (a, b) => a.share - b.share,
    },
    {
      title: "سود تخصیص‌یافته",
      dataIndex: "profit",
      key: "profit",
      align: "center",
      render: (v) => v?.toLocaleString(),
    },
    {
      title: "برداشت",
      dataIndex: "drawings",
      key: "drawings",
      align: "center",
      render: (v) => v?.toLocaleString(),
    },
    {
      title: "سرمایه",
      dataIndex: "capital",
      key: "capital",
      align: "center",
      render: (v) => v?.toLocaleString(),
    },
    {
      title: "عملیات",
      key: "actions",
      align: "center",
      width: 50,
      fixed: "right",
      render: (_, record) => {
        // عملیات حرفه‌ای بدون آیکون، با Switch و دکمه‌های متنی
        // Use router.push for navigation (App Router)
    return (
          
      <Button
        type="primary" className="text-white" size="middle"
              
              block
              onClick={() =>
                router.push(
                  `/shareholders/pages/shareholder_profile/${record.id}`,
                )
              }
            >
              مشاهده جزییات
            </Button>
            
     
        );
      },
    },
  ];

  // جزییات هر ردیف (ACCA: اطلاعات کلیدی)
  const expandedRowRender = (record) => (
    <div className="p-4 bg-gray-50 rounded grid grid-cols-1 md:grid-cols-2 gap-2">
      <div>
        <b>کد شریک:</b> {record.id}
      </div>
      <div>
        <b>نام:</b> {record.name}
      </div>
      <div>
        <b>وضعیت:</b> {record.status}
      </div>
      <div>
        <b>سهم:</b> {record.share}%
      </div>
      <div>
        <b>سود تخصیص‌یافته:</b> {record.profit?.toLocaleString()}
      </div>
      <div>
        <b>برداشت:</b> {record.drawings?.toLocaleString()}
      </div>
      <div>
        <b>سرمایه:</b> {record.capital?.toLocaleString()}
      </div>
      <div>
        <b>تاریخ عضویت:</b> {record.joinDate}
      </div>
      <div>
        <b>کد ملی:</b> {record.nationalId}
      </div>
      <div>
        <b>موبایل:</b> {record.mobile}
      </div>
      <div>
        <b>توضیحات:</b> {record.notes || "-"}
      </div>
      {/* اطلاعات بیشتر مانند سوابق پرداخت سود، سوابق برداشت و ... */}
    </div>
  );

  return (
    <>
      <div className="flex flex-row gap-4 my-4">
        <Input
          placeholder="جستجو نام..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
        <Select
          placeholder="فیلتر وضعیت"
          allowClear
          value={statusFilter}
          onChange={setStatusFilter}
        >
          <Select.Option value="فعال">فعال</Select.Option>
          <Select.Option value="غیرفعال">غیرفعال</Select.Option>
        </Select>
      </div>
      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        expandable={{
          expandedRowRender,
          expandedRowKeys,
          onExpand: (expanded, record) => {
            setExpandedRowKeys((keys) =>
              expanded
                ? [...keys, record.id]
                : keys.filter((k) => k !== record.id),
            );
          },
        }}
        pagination={false}
        size="small"
        bordered
      />
    </>
  );
};

export default ShareholderTable;
