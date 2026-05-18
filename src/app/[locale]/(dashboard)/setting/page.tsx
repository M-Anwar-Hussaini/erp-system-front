// @ts-nocheck
"use client";
// @ts-nocheck
import { use, useEffect, useState } from "react";
import { Tabs, Popover, Skeleton } from "antd";
import { User2Icon } from "lucide-react";
import TabContent from "./components/TabContent";

// Purpose:
// - Sidebar for settings with hover popovers (Persian hints)
// - Clicking a tab renders its TabContent on the right with a loading skeleton

export default function SettingSideBar() {
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(false);
  


  useEffect(() => {
    // whenever the active tab changes we show a short loading skeleton
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);


  if (loading) {
    return (
      <div className="flex gap-6 w-full">
        <div className="w-[260px] bg-gray-50 rounded-md p-4 shadow min-h-screen flex flex-col items-start">

        <Skeleton active/>
        </div>
        <div className="flex-1 min-h-screen w-full bg-gray-50 rounded-md shadow-sm p-4">
        <Skeleton active  />
        </div>
      </div>)
  }




  const handleTabChange = (key) => {
    setActiveTab(key);
  };

  // Helper to create a label node with a Popover (shows on hover)
  const renderLabel = (text, popText) => {
    return (
      <div className="flex items-center justify-between w-full pr-2">
        <Popover content={popText} placement="left">
          <span className="capitalize text-sm">{text}</span>
        </Popover>
      </div>
    );
  };

  const items = [
    {
      label: renderLabel(
        "general",
        "تنظیمات عمومی — اطلاعات شرکت، تاریخ مالی، زبان",
      ),
      key: "general",
    },
    {
      label: renderLabel(
        "user management",
        "مدیریت کاربران — ساخت، ویرایش، غیرفعال‌سازی",
      ),
      key: "user_management",
    },
    {
      label: renderLabel("roles", "نقش‌ها — تعریف دسترسی‌ها برای ماژول‌ها"),
      key: "Role_and_permission",
    },
    { label: renderLabel("logs", "لاگ‌ها — تغییرات و دسترسی‌ها"), key: "logs" },
 
  ];

  // Mapping for TabContent titles/descriptions
  const tabMeta = {
    general: {
      title: "General Settings",
      description: "تنظیمات پایه سیستم و اطلاعات شرکت",
    },
    userinfo: { title: "User Info", description: "اطلاعات پایه کاربر" },
    user_management: {
      title: "User Management",
      description: "ایجاد و کنترل حساب‌های کاربری",
    },
   Role_and_permission: { title: "Roles and Permissiona", description: "ساخت صلاحیت و تایین " },
    logs: { title: "Logs", description: "مشاهده تاریخچه تغییرات" },
 
  };

  const meta = tabMeta[activeTab] || { title: activeTab, description: "" };

  return (
    <div className="flex gap-6 w-full">
      {/* Sidebar column */}
      <div className="w-[260px] bg-gray-50 rounded-md p-4 shadow min-h-fit flex flex-col items-start">
        <div className="flex flex-col items-center gap-2 mb-1">
          <span className="rounded-full p-5 bg-slate-200 mt-5">
            <User2Icon size={62} />
          </span>
          <h2 className="text-sm text-slate-700 font-semibold">
            mohammad hussain Sarvari
          </h2>
          <p className="text-xs text-slate-500">
            mohammad.hussain.sarvari@example.com
          </p>
          <span className="text-lg font-bold">Admin</span>
        </div>

        <div className="mt-4 w-full">
          <Tabs
            tabPlacement="right"
            size="small"
            // type="card"
            defaultActiveKey="general"
            activeKey={activeTab}
            onChange={handleTabChange}
            items={items}
            tabBarStyle={{ marginBottom: 0, marginTop: 0, width: "100%" }}
          />
        </div>
      </div>

      {/* Content column: renders the selected tab's component with skeleton while loading */}
      <div className="flex-1 min-h-screen bg-gray-50 rounded-md shadow-sm">
        <TabContent
          tabKey={activeTab}
          title={meta.title}
          description={meta.description}
        />
      </div>
    </div>
  );
}
