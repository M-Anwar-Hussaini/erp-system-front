// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useMemo, useCallback } from "react";
import { Select, Typography, Button, theme as antdTheme } from "antd";
import { UserOutlined, PlusOutlined } from "@ant-design/icons";
import { useAppTranslations } from '@/hooks/use-app-translations';
import AddNewCustomerModal from "./addNewCustomer";

const { Text } = Typography;

function CustomerSelect({
  activePanel,
  open,
  setOpen,
  setActivePanel,
  customers,
  setCustomers,
  setisOpenChooseProduct,
  setSelected,
}) {
  const { darkmode } = useAppTranslations();
  const { useToken } = antdTheme;
  const { token } = useToken();

  const [query, setQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  /* ---------------- handlers (stable) ---------------- */

  const handleAddCustomer = useCallback((newCustomer) => {
    if (!newCustomer?.name?.trim()) return;

    const customer = {
      id: newCustomer.id || Date.now(),
      name: newCustomer.name.trim(),
      group: newCustomer.group || "Default",
    };

    setCustomers(prev => [...prev, customer]);
    setSelected(customer);
    setQuery(customer.name);
    setShowAddModal(false);
  }, [setCustomers, setSelected]);

  const handleSelect = useCallback((value) => {
    setQuery(value || "");
    const customerObj = customers.find(c => c.name === value);
    setSelected(customerObj || null);
    setOpen(false);
  }, [customers, setSelected, setOpen]);

  const handleSearch = useCallback((value) => {
    setQuery(value);
    setActivePanel("customer");
    setisOpenChooseProduct(false);
  }, [setActivePanel, setisOpenChooseProduct]);

  const handleFocus = useCallback(() => {
    setActivePanel("customer");
    setOpen(true);
    setisOpenChooseProduct(false);
  }, [setActivePanel, setOpen, setisOpenChooseProduct]);

  const handleAddNewClick = useCallback(() => {
    setShowAddModal(true);
    setOpen(false);
  }, [setOpen]);

  /* ---------------- filter + limit suggestions ---------------- */

  const filteredCustomers = useMemo(() => {
    if (!query) return customers.slice(0, 10);
    const q = query.toLowerCase();
    return customers
      .filter(c => c.name.toLowerCase().includes(q))
      .slice(0, 10);
  }, [customers, query]);

  const options = useMemo(() => (
    filteredCustomers.map(c => ({
      value: c.name,
      label: (
        <span className="flex items-center px-1 py-0">
          {c.name}
        </span>
      ),
    }))
  ), [filteredCustomers]);

  /* ---------------- render ---------------- */

  return (
    <div onClick={(e) => e.stopPropagation()} className="w-[300px]">
      <Select
        open={open && activePanel === "customer"}
        value={query || undefined}
        showSearch
        allowClear
        size="medium"
        placeholder="Select or search customer..."
        className="w-full"
        popupMatchSelectWidth={300}
        onSearch={handleSearch}
        onFocus={handleFocus}
        onChange={handleSelect}
        options={options}
        notFoundContent={
          <Button
            type="text"
            icon={<PlusOutlined />}
            onClick={handleAddNewClick}
            className="flex items-center gap-2 px-2 py-1 w-full justify-start"
          >
            <Text>Add new customer</Text>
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
        <AddNewCustomerModal
          open={showAddModal}
          customerName={query}
          setOpen={setShowAddModal}
          onAddCustomer={handleAddCustomer}
          defaultGroupOptions={["Retail", "Wholesale", "VIP"]}
        />
      )}
    </div>
  );
}

export default React.memo(CustomerSelect);
