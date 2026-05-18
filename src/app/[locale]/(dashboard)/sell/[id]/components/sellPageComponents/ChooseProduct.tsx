// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useRef, useState, useMemo, useCallback } from "react";
import { AutoComplete, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useAppTranslations } from '@/hooks/use-app-translations';
import ChooseProductService from "../../services/sellPageService/ChooseProductServices";

function ProductSearch({
  setActivePanel,
  query,
  setQuery,
  setshowSellAmountModel,
  isOpen,
  setselectCustomerflg,
  setIsOpen,
  setopenCustomerBox,
  setSelected,
  products = [],
}) {
  const { darkmode } = useAppTranslations();

  const inputRef = useRef(null);
  const autoCompleteRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(-1);

  /* ---------------- service logic ---------------- */

  const {
    handleKeyDown,
    highlightMatch,
    results,
  } = ChooseProductService({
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
    setselectCustomerflg,
    inputRef,
  });
  

  /* ---------------- handlers ---------------- */

  const handleSelect = useCallback((_, option) => {
    setSelected(option.item);
    setQuery("");
    setIsOpen(false);
    setselectCustomerflg(true);
    setshowSellAmountModel(true);
  }, [
    setSelected,
    setQuery,
    setIsOpen,
    setselectCustomerflg,
    setshowSellAmountModel,
  ]);

  const handleSearch = useCallback((val) => {
    setActivePanel("product");
    setQuery(val);
    setActiveIndex(-1);
    setIsOpen(true);
  }, [setActivePanel, setQuery, setIsOpen]);

  const handleFocus = useCallback(() => {
    setIsOpen(true);
    setopenCustomerBox(false);
  }, [setIsOpen, setopenCustomerBox]);

  /* ---------------- options (memoized) ---------------- */

  const options = useMemo(() => (
    results.map((item, index) => ({
      value: item.name,
      label: (
        <div
          className={`flex justify-between ${
            index === activeIndex ? "font-semibold" : ""
          }`}
        >
          <span>
            {item.id}:{" "}
            {query
              ? highlightMatch(item.name, query)
              : item.name}
          </span>
        </div>
      ),
      item,
    }))
  ), [results, activeIndex, query, highlightMatch]);

  /* ---------------- render ---------------- */

  return (
    <div
      className="w-full z-900 "
      onClick={(e) => e.stopPropagation()}
    >
      <AutoComplete
        ref={autoCompleteRef}
        open={isOpen}
        value={query}
        options={options}
        onSelect={handleSelect}
        onSearch={handleSearch}
        notFoundContent="این محصول در سیستم ثبت نیست"
        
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
    </div>
  );
}

export default React.memo(ProductSearch);
