// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useRef, useState, useMemo, useCallback } from "react";
import { AutoComplete, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useAppTranslations } from '@/hooks/use-app-translations';
import ChooseProductService from "../../services/buyPage/ChooseProduct";
import { message } from "antd";
import AddNewProduct from "@/app/[locale]/(dashboard)/production/components/addNewProduct";

function ProductSearch({
query
,setQuery
,selected
,setSelected
,setselectSupplierflg
,activePanel
,setActivePanel
,setopenSupplierBox
,isOpen
,setIsOpen
,setshowSellAmountModel
,products
}) {
  const [messageApi, contextHolder] = message.useMessage();
  const [productions, setProductions] = useState([]);
  const { darkmode } = useAppTranslations();

  const inputRef = useRef(null);
  const autoCompleteRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [showAddProductModal, setShowAddProductModal] = useState(false);

  /* ---------------- service logic ---------------- */
  const { handleKeyDown, highlightMatch, results } = ChooseProductService({
    products,
    query,
    setSelected,
    setQuery,
    setIsOpen,
    setActiveIndex,
    setshowSellAmountModel,
    autoSelectRef: autoCompleteRef,
    isOpen,
    activeIndex,
    setselectSupplierflg,
    inputRef,
  });

  /* ---------------- handlers ---------------- */
  const handleSelect = useCallback(
    (_, option) => {
      setSelected(option.item);
      setQuery("");
      setIsOpen(false);
      setselectSupplierflg(true);
      setshowSellAmountModel(true);
    },
    [setSelected, setQuery, setIsOpen, setselectSupplierflg, setshowSellAmountModel]
  );

  const handleSearch = useCallback(
    (val) => {
      setActivePanel("product");
      setQuery(val);
      setActiveIndex(-1);
      setIsOpen(true);
    },
    [setActivePanel, setQuery, setIsOpen]
  );

  const handleFocus = useCallback(() => {
    setIsOpen(true);
    // setopenSupplierBox(false);
  }, [setIsOpen, setopenSupplierBox]);

  /* ---------------- options (memoized) ---------------- */
  const options = useMemo(
    () =>
      results.map((item, index) => ({
        value: item.name,
        label: (
          <div className={`flex justify-between ${index === activeIndex ? "font-semibold" : ""}`}>
            <span>{item.id}: {query ? highlightMatch(item.name, query) : item.name}</span>
          </div>
        ),
        item,
      })),
    [results, activeIndex, query, highlightMatch]
  );

  /* ---------------- render ---------------- */
  return (
    <div className="relative w-full" onClick={(e) => e.stopPropagation()}>
      <AutoComplete
        ref={autoCompleteRef}
        open={isOpen && results.length > 0} // فقط وقتی محصول هست dropdown باز شود
        value={query}
        options={options}
        onSelect={handleSelect}
        onSearch={handleSearch}
        className={`${darkmode ? "dark-dropdown" : ""} w-full`}
      >
        <Input
          ref={inputRef}
          placeholder="Press / to start search"
          prefix={<SearchOutlined />}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          size="medium"
        />
      </AutoComplete>

      {/* پیام محصول پیدا نشد */}
      {isOpen && query && results.length === 0 && (
        <div className="absolute w-full bg-white  rounded-md mt-1 p-2 z-50 shadow-md text-center">
          <span
            className="cursor-pointer text-blue-600"
            onMouseDown={(e) => e.preventDefault()} // جلوگیری از بسته شدن dropdown
            onClick={() => setShowAddProductModal(true)}
          >
          
        ! ثبت سیستم نیست برای ثبت محصول کلیک کنید ({query})
          </span>
        </div>
      )}

   {contextHolder}

<AddNewProduct

buyPageFlag={true}
onClose={()=>setShowAddProductModal(false)}
  addOpen={showAddProductModal}
  setAddOpen={setShowAddProductModal}
  setProductions={setProductions}
  messageApi={messageApi}
/>

    </div>
  );
}

export default React.memo(ProductSearch);
