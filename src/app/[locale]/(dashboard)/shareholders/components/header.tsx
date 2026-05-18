// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Modal } from "antd";

import AddShareholder from "./add_shareholder";

const groupingOptions = [
  { value: "all", label: "همه" },
  { value: "groupA", label: "گروه الف" },
  { value: "groupB", label: "گروه ب" },
  { value: "groupC", label: "گروه ج" },
];

export default function Header() {
  const [searchText, setSearchText] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const closeAddModal = () => setIsAddOpen(false);

  return (
    <div className="header flex justify-between w-full flex-row-reverse items-center gap-4 rounded-md border border-slate-200 p-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">سهامداران</h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="rounded-md bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
        >
          افزودن سهامدار جدید
        </button>
      </div>
      <AddShareholder open={isAddOpen} closeAddModal={closeAddModal} />
    </div>
  );
}
