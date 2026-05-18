// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState, useRef } from "react";
import {
  Table,
  Button,
  Tabs,
  Space,
  Typography,
  Tour,
  Modal,
  Form,
  Input,
  Select,
  Popover,
  Popconfirm,
  Switch,
  DatePicker,
  InputNumber,
  Tag,
} from "antd";
import AccountModal from "../components/chartOfAccount/addNewAccount";
import {
  PlusOutlined,
  BankOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import useCOAService from "../services/chartOfAccount/COAservice";

const { Text } = Typography;
const { Option } = Select;

/* ---------------------- MAIN PAGE ---------------------- */

export default function ChartOfAccounts() {
  const tableRef = useRef(null);
  const tabRef = useRef(null);
  const actionRef = useRef(null);

  const [tourOpen, setTourOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [editingKey, setEditingKey] = useState(null);
  const [editName, setEditName] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const { data, setData } = useCOAService();

  const tabItems = [
    { key: "all", label: "تمام حساب‌ها" },
    { key: "assets", label: "دارایی‌ها" },
    { key: "liabilities", label: "بدهی‌ها" },
    { key: "equity", label: "حقوق مالکانه" },
    { key: "expenses", label: "هزینه‌ها" },
    { key: "income", label: "درآمد" },
  ];
  


/* ---------- FILTER BY TAB & SEARCH (recursive) ---------- */
const filterDataByTab = (list) => {
  let tabFiltered = list;

  if (activeTab !== "all") {
    const tabKeyMap = {
      assets: "1",
      liabilities: "2",
      equity: "3",
      expenses: "5",
      income: "4",
    };
    const mainKey = tabKeyMap[activeTab];

    tabFiltered = list.filter((item) => item.key === mainKey);
  }

  // تابع بازگشتی برای فیلتر کردن children
  const filterRecursive = (items) => {
    return items
      .map((item) => {
        let matchedChildren = [];
        if (item.children) {
          matchedChildren = filterRecursive(item.children);
        }

        // اگر خود parent یا یکی از children match شد، parent را نگه می‌دارد
        if (
         item.name.toLowerCase().includes(search.toLowerCase())||
          (item.code && item.code.toLowerCase().includes(search.toLowerCase())) ||
          matchedChildren.length
        ) {
          return {
            ...item,
            children: matchedChildren.length ? matchedChildren : item.children,
          };
        }

        return null;
      })
      .filter(Boolean);
  };

  return filterRecursive(tabFiltered);
};

const filteredData = filterDataByTab(data);
















// کلیدهای تمام حساب‌های پیش فرض
const defaultKeys = [
  "1","1-1","1-1-1","1-1-1-1","1-1-1-2","1-1-1-3",
  "1-1-2","1-1-2-1","1-1-2-2","1-1-2-3",
  "1-1-3","1-1-3-1","1-1-3-2",
  "1-1-4","1-1-4-1","1-1-4-2","1-1-4-3",
  "1-1-5","1-1-5-1","1-1-5-2","1-1-5-3","1-1-5-4","1-1-5-5",
  "1-1-6","1-1-6-1","1-1-6-2","1-1-6-3",
  "1-2","1-2-1","1-2-2","1-2-3","1-2-4","1-2-5","1-2-6","1-2-7","1-2-8","1-2-9",
  "2","2-1","2-1-1","2-1-2","2-1-3","2-1-4","2-1-5",
  "2-2","2-2-1","2-2-2",
  "3","3-1","3-2","3-3","3-4",
  "4","4-1","4-2","4-3","4-4","4-5",
  "5","5-1","5-1-1","5-1-2","5-1-3","5-1-4","5-1-5","5-1-6",
  "5-2","5-2-1","5-2-2","5-2-3",
  "5-3","5-3-1","5-3-2","5-3-3"
];








  /* ---------- YTD ---------- */
const calcBalance = (record) => {
  if (!record.children || record.children.length === 0) {
    // اگر حساب واقعی است، مانده خودش را برگردان
    return record.opening_balance || 0;
  }
  // اگر گروه است، جمع فرزندان
  return record.children.reduce(
    (sum, c) => sum + (c.opening_balance || 0),
    0
  );
};


  /* ---------- INLINE EDIT ---------- */

  const startEdit = (record) => {
    setEditingKey(record.key);
    setEditName(record.name);
  };

  const saveEdit = (key) => {
    const newData = [...data];

    newData.forEach((g) => {
      if (g.key === key) g.name = editName;

      if (g.children) {
        g.children.forEach((c) => {
          if (c.key === key) c.name = editName;
        });
      }
    });

    setData(newData);
    setEditingKey(null);
  };

  /* ---------- ACTIVE SWITCH ---------- */

  const toggleAccount = (record) => {
    const newData = [...data];

    newData.forEach((g) => {
      if (g.key === record.key) g.active = !g.active;

      if (g.children) {
        g.children.forEach((c) => {
          if (c.key === record.key) c.active = !c.active;
        });
      }
    });

    setData(newData);
  };

  /* ---------- ADD ACCOUNT ---------- */

const addAccount = () => {
  form.validateFields().then((values) => {
    console.log(values)

   const newAccount = {
  key: values.code,              // برای Table
  account_id: values.code,       // آماده برای DB

  code: values.code,
  name: values.name,

  parent_id: values.parent || null,   // برای backend
  parent: values.parent || null,      // برای UI

  account_type: values.account_type || null,
  nature: values.nature,

  currency: values.currency || "AFN",

  opening_balance: Number(values.opening_balance) || 0,

  is_control: values.is_control || false,
  is_postable: values.is_postable || false,

  active: true,
  system_account: false,

  description: values.description || "",

   children: values.is_postable ? undefined : [], 
};

    let updatedData = [...data];

    // اگر حساب والد انتخاب شده باشد
    if (newAccount.parent) {
      const addToParent = (items) => {
        return items.map(item => {
          if (item.key === newAccount.parent) {
            const children = item.children || [];
            return { ...item, children: [...children, newAccount] };
          }
          if (item.children) {
            return { ...item, children: addToParent(item.children) };
          }
          return item;
        });
      };
      updatedData = addToParent(updatedData);
    } else {
      // اگر حساب مستقل است، به سطح اصلی اضافه می‌کنیم
      updatedData.push(newAccount);
    }

    setData(updatedData);
    form.resetFields();
    setModalOpen(false);

    // --- آینده: اینجا می‌توانید درخواست POST به بک‌اند بزنید ---
    // fetch('/api/accounts', { method: 'POST', body: JSON.stringify(newAccount) })
  });
};

  /* ---------- COLUMNS ---------- */

  const columns = [
    {
      title: (
        <Popover content="این ایدی هر حساب است. این اتومات تولید میشود و باید تکراری نباشد">
          {" "}
          کد حساب{" "}
        </Popover>
      ),
      dataIndex: "code",
      align: "center",
    },
    {
      title: (
        <Popover content="این نام حساب ها و گروپ ها را نشان میدهد شما میتوانید از قسمت  ویرایش نام در صورت که اشتباه داشته باشد اصلاح کنید : نوت : تنها حساب های غیر سیستمی قابلیت ویرایش را دارد ">
          {" "}
          نام حساب
        </Popover>
      ),
      dataIndex: "name",
      align: "center",
      render: (text, record) => {
        if (editingKey === record.key) {
          return (
            <Space>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />

              <Button
                size="small"
                type="primary"
                onClick={() => saveEdit(record.key)}
              >
                ذخیره
              </Button>

              <Button size="small" onClick={() => setEditingKey(null)}>
                لغو
              </Button>
            </Space>
          );
        }

        return text;
      },
    },

    {
      title: "ماهیت",
      dataIndex: "nature",
      align: "center",
      render: (v) =>
        v === "debit" ? (
          <Tag color="blue">Debit</Tag>
        ) : (
          <Tag color="green">Credit</Tag>
        ),
    },

    {
      title: (
        <Popover content="این مجموعه تمام زیر گروپ ها را نشان میدهد.">
          {" "}
          جمع سال{" "}
        </Popover>
      ),
      align: "center",
      render: (_, record) => calcBalance(record),
    },

  {
  title: (
    <Popover content="اینجا شما میتوانید حساب های غیر سیستمی را غیر فعال یا ویرایش کنید">
      عملیات
    </Popover>
  ),
  align: "center",
render: (_, record) => {
  const isDefault = defaultKeys.includes(record.key);

  return (
    <Space>
      {!isDefault && (
        <Button size="small" onClick={() => startEdit(record)}>ویرایش</Button>
      )}

      {!isDefault && (
        <Popconfirm
          title="غیر فعال شود؟"
          onConfirm={() => toggleAccount(record)}
        >
          <Switch
            checked={record.active}
            checkedChildren="فعال"
            unCheckedChildren="غیرفعال"
          />
        </Popconfirm>
      )}

      {isDefault && <Tag color="orange">حیاتی</Tag>}
    </Space>
  );
}
}
  ];

  /* ---------- FILTER ---------- */


  /* ---------- TOUR ---------- */

  const steps = [
    {
      title: "تب‌ها",
      description: "در این قسمت میتوانید نوع حساب را انتخاب کنید.",
      target: () => tabRef.current,
    },
    {
      title: "جدول حساب‌ها",
      description: "در این جدول لیست حساب‌ها نمایش داده میشود.",
      target: () => tableRef.current,
    },
  ];

  /* ---------------------- UI ---------------------- */

  return (
    <div style={{ padding: 24 }}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <Popover
          title="حساب های دفتر کل"
          content="در این صفحه شما میتوانید برای هر بخش حساب بسازید و گروپ بندی کنید به طور مثال شما میتوانید مصارف تان را گروپ بندی کنید مصارف غذا مصارف برق وغیره"
        >
          <Text strong style={{ fontSize: 22 }}>
            دفتر کل حساب‌ها
          </Text>
        </Popover>

        <div style={{ fontSize: 14, color: "#777" }}>
          مدیریت Chart of Accounts
        </div>
      </div>

      <Space style={{ marginBottom: 16 }}>
        <Input
          placeholder="جستجو کد یا نام حساب"
          allowClear
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 200 }}
        />

        <Popover
          title="ساخت حساب جدید"
          content="برای ساخت حساب مثال ساخت حساب مصارف (کرایه دفتر)  وغیره اینجا کلیک کنید "
        >
          <Button type="primary" onClick={() => setModalOpen(true)}>
            ساخت حساب
          </Button>
        </Popover>


        <Popover
          title="دانلود گزارش PDF"
          content="برای دانلود گزارش به اساس pdf اینجا کلیک کنید"
        >
          <Button icon={<FilePdfOutlined />} />
        </Popover>

        <Popover
          title="دانلود گزارش Excel"
          content="برای دانلود گزارش به اساس Excel اینجا کلیک کنید"
        >
          <Button icon={<FileExcelOutlined />} />
        </Popover>
        <Button icon={<InfoCircleOutlined />} onClick={() => setTourOpen(true)}>
          راهنما
        </Button>
      </Space>

      <div ref={tabRef}>
        <Tabs
          activeKey={activeTab}
          onChange={(k) => setActiveTab(k)}
          items={tabItems}
        />
      </div>

      <div ref={tableRef}>
        <Table
          columns={columns}
          dataSource={filteredData}
          size="small"
          bordered
          pagination={false}
        />
      </div>

      <Tour open={tourOpen} onClose={() => setTourOpen(false)} steps={steps} />

      {/* ---------------- MODAL ADD ACCOUNT ---------------- */}

      <AccountModal
        modalOpen={modalOpen}
        setModalOpen={setModalOpen}
        addAccount={addAccount}
        data={data}
        form={form}
      />
    </div>
  );
}
