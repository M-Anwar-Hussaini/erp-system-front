// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useEffect, useState } from "react";
import { Skeleton } from "antd";


import GeneralTab from "./tab_page/general";
import UserManagement from "./tab_page/user_management";
import Rule_and_permissions from './tab_page/role_and_permissions'

// Purpose:
// - Reusable tab content component that shows a Skeleton while loading
// - Accepts `tabKey`, `title`, and `description` and simulates loading

export default function TabContent({ tabKey, title, description }) {
  // `loading` controls skeleton visibility while the tab content initializes
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // whenever the active tab changes we show a short loading skeleton
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [tabKey]);

  if (loading) {
    return (
      <div className="flex-1 p-6">
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  return (
    <div className="flex-1">
      {tabKey === "general" && <GeneralTab />}
      {tabKey === "user_management" && <UserManagement />}
      {tabKey === "Role_and_permission" && <Rule_and_permissions /> }
    </div>
  );
}
