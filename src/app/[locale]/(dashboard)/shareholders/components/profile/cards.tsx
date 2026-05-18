// @ts-nocheck
"use client";
// @ts-nocheck
import React from "react";
import { Card as AntCard, Popover } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

// Card summary for shareholder profile (feature-based, UI only)
// Shows total shares, investment, and dividends with popovers

export default function Card({ profile }) {
  if (!profile) return null;

  // Last transaction: from transactions[0].all, last item
  let lastTx = null;
  if (
    profile.transactions &&
    Array.isArray(profile.transactions) &&
    profile.transactions.length > 0 &&
    profile.transactions[0].all &&
    Array.isArray(profile.transactions[0].all) &&
    profile.transactions[0].all.length > 0
  ) {
    lastTx =
      profile.transactions[0].all[profile.transactions[0].all.length - 1];
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {/* Total Shares */}
      <AntCard className="w-full">
        <div className="flex items-center gap-2">
          <span className="font-semibold">درصد سهام</span>
          <Popover content="درصد سهم مالکیت این سهامدار" placement="top">
            <InfoCircleOutlined className="text-blue-400" />
          </Popover>
        </div>
        <div className="text-2xl font-bold mt-2">{profile.share}%</div>
      </AntCard>
      {/* Total Investment */}
      <AntCard className="w-full">
        <div className="flex items-center gap-2">
          <span className="font-semibold">سرمایه‌گذاری کل</span>
          <Popover content="مجموع سرمایه‌گذاری این سهامدار" placement="top">
            <InfoCircleOutlined className="text-blue-400" />
          </Popover>
        </div>
        <div className="text-2xl font-bold mt-2">
          {profile.capital?.toLocaleString()}
        </div>
      </AntCard>
      {/* Withdrawn */}
      <AntCard className="w-full">
        <div className="flex items-center gap-2">
          <span className="font-semibold">برداشت</span>
          <Popover
            content="مجموع برداشت این سهامدار (سود یا سرمایه)"
            placement="top"
          >
            <InfoCircleOutlined className="text-blue-400" />
          </Popover>
        </div>
        <div className="text-2xl font-bold mt-2">
          {profile.drawings?.toLocaleString()}
        </div>
      </AntCard>
      {/* Profit to be paid */}
      <AntCard className="w-full">
        <div className="flex items-center gap-2">
          <span className="font-semibold">سود قابل پرداخت</span>
          <Popover
            content="سودی که باید به این سهامدار پرداخت شود"
            placement="top"
          >
            <InfoCircleOutlined className="text-blue-400" />
          </Popover>
        </div>
        <div className="text-2xl font-bold mt-2">
          {profile.profit?.toLocaleString() ?? 0}
        </div>
      </AntCard>
    </div>
  );
}
