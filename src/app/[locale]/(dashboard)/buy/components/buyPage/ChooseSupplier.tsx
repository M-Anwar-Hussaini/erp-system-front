// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useMemo, useCallback } from "react";
import { Select, Typography, Button, theme as antdTheme } from "antd";
import { UserOutlined, PlusOutlined } from "@ant-design/icons";
import { useAppTranslations } from '@/hooks/use-app-translations';
import AddNewSupplierModal from "./addNewSupplier";
import useDebounce from "@/hooks/useDebounce";

const { Text } = Typography;

function SupplierSelect({
  activePanel,
  open,
  setOpen,
  setActivePanel,
  Suppliers,
  setSuppliers,
  setisOpenChooseProduct,
  setSelected,
}) {

  const { darkmode } = useAppTranslations();
  const { useToken } = antdTheme;
  const { token } = useToken();

  const [query, setQuery] = useState("");
  const { debouncedValue } = useDebounce(query, { delay: 2000 });

  const [showAddModal, setShowAddModal] = useState(false);

  /* ---------------- handlers (stable) ---------------- */

  const handleAddSupplier = useCallback((newSupplier) => {
    if (!newSupplier?.name?.trim()) return;

    const Supplier = {
      id: newSupplier.id || Date.now(),
      name: newSupplier.name.trim(),
      group: newSupplier.group || "Default",
    };

    setSuppliers(prev => [...prev, Supplier]);
    setSelected(Supplier);
    setQuery(Supplier.name);
    setShowAddModal(false);
  }, [setSuppliers, setSelected]);

  const handleSelect = useCallback((value) => {
    
    setQuery(value || "");
    const SupplierObj = Suppliers.find(c => c.name === value);
    setSelected(SupplierObj || null);
    setOpen(false);
  }, [Suppliers, setSelected, setOpen]);

  const handleSearch = useCallback((value) => {
    setQuery(value);
    setActivePanel("Supplier");
    setisOpenChooseProduct(false);
  }, [setActivePanel, setisOpenChooseProduct]);

  const handleFocus = useCallback(() => {
    setActivePanel("Supplier");
    setOpen(true);
    setisOpenChooseProduct(false);
  }, [setActivePanel, setOpen, setisOpenChooseProduct]);

  const handleAddNewClick = useCallback(() => {
    setShowAddModal(true);
    setOpen(false);
  }, [setOpen]);

  /* ---------------- filter + limit suggestions ---------------- */

const filteredSuppliers = useMemo(() => {
  if (!debouncedValue) return Suppliers.slice(0, 10);

  const q = debouncedValue.toLowerCase();

  return Suppliers
    .filter(c => c.name.toLowerCase().includes(q))
    .slice(0, 10);

}, [Suppliers, debouncedValue]);


const options = useMemo(() => {
  return filteredSuppliers.map(c => ({
    value: c.name,
    label: (
      <span className="flex items-center px-1 py-0">
        {c.name}
      </span>
    ),
  }));
}, [filteredSuppliers]);


  /* ---------------- render ---------------- */

  return (
    <div onClick={(e) => e.stopPropagation()} className="w-[300px]">
      <Select
        open={open && activePanel === "Supplier"}
        value={query || undefined}
        showSearch
        allowClear
        size="medium"
        placeholder="Select or search Supplier..."
        className="w-full"
        popupMatchSelectWidth={300}
        onSearch={handleSearch}
        onFocus={handleFocus}
        onClick={handleFocus}
     
        onChange={handleSelect}
        options={options}
        notFoundContent={
          <Button
            type="text"
            icon={<PlusOutlined />}
            onClick={handleAddNewClick}
            className="flex items-center gap-2 px-2 py-1 w-full justify-start"
          >
            <Text>Add new Supplier</Text>
          </Button>
        }
        suffixIcon={<UserOutlined />}
        // popupRende={(menu) => (
        //   <div
        //     className="max-h-200 overflow-y-auto" // حداکثر ارتفاع ثابت
        //     style={{
        //       backgroundColor: token.colorBgContainer, // استفاده از theme Antd
        //     }}
        //   >
        //     {menu}
        //   </div>
        // )}
      />

      {showAddModal && (
        <AddNewSupplierModal
          open={showAddModal}
          SupplierName={query}
          setOpen={setShowAddModal}
          onAddSupplier={handleAddSupplier}
          defaultGroupOptions={["Retail", "Wholesale", "VIP"]}
        />
      )}
    </div>
  );
}

export default React.memo(SupplierSelect);
