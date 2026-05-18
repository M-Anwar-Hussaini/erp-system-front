// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Option, Trash } from "lucide-react";
import { Table, Input, InputNumber, Select, Button, notification } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';
import faToEn from "@/services/helper";
const { TextArea } = Input;
import useBuyAmountLogic from "../../services/buyPage/BuyAmount";

function SaleAmount({
  setselectCustomerflg = true,
  record = [],
  selectedProduct = [],
  setTotalPurchase = [],
  items = [],
  setItems = [],
  setshowSellAmountModel = [],
  productData = [],
  preSaleFlag = false,
  warehouseOptions = ["Main", "Warehouse A", "Warehouse B"],
}) {
  const {
    columns,
    update,

    remove,
    safeNumber,
    flags,
    setFlags,
    darkmode,
    unitOptions,
    openPreSale,
    setOpenPreSale,
    visible,
    setVisible,
    customFieldName,
    setcustomFieldName,
    lastProductRef,
    api,
    contextHolder,
  } = useBuyAmountLogic({
    items,
    setItems,
    selectedProduct,
    productData,
    warehouseOptions,
    setTotalPurchase,
    setshowSellAmountModel,
    setselectCustomerflg,
    isPreSalePage: preSaleFlag,
  });

  return (
    <div className={`${darkmode ? "text-white" : ""}`}>
      {contextHolder}

      <Table
        key={record.id}
        bordered
        size="small"
        columns={columns}
        dataSource={items}
        rowKey="id"
        pagination={false}
        expandable={{
          
          expandedRowRender: (record) => (
            <div className="mt-2">
              <Table
                bordered
                size="small"
                pagination={false}
                dataSource={[
                  {
                    key: record.id,

                    note: (
                      <TextArea
                        rows={1}
                        value={record.note}
                        onChange={(e) =>
                          update(record.id, "note", e.target.value)
                        }
                      />
                    ),

                    discountAmount: (
                      <InputNumber
                        min={0}
                        disabled={flags.discountAmount}
                        value={safeNumber(record.discountAmount, 0)}
                        parser={faToEn}
                        onChange={(v) => {
                          const val = safeNumber(v, 0);
                          update(record.id, "discountAmount", val);
                          setFlags({
                            discountAmount: false,
                            discountPercent: val > 0,
                          });
                        }}
                      />
                    ),

                    discountPercent: (
                      <InputNumber
                        min={0}
                        max={100}
                        value={safeNumber(record.discountPercent, 0)}
                        disabled={flags.discountPercent}
                        parser={faToEn}
                        onChange={(v) => {
                          const val = safeNumber(v, 0);

                          if (val > 100) {
                            api.error({
                              placement: "top",
                              message: "خطا",
                              description:
                                "درصد تخفیف نمی‌تواند بیشتر از 100 باشد",
                            });
                            update(record.id, "discountPercent", 100);
                            return;
                          }

                          update(record.id, "discountPercent", val);

                          setFlags({
                            discountAmount: val > 0,
                            discountPercent: false,
                          });
                        }}
                      />
                    ),

                    // ----------- Tax Type -----------
                    taxType: (
                      <Select
                        value={record.taxType || "%"}
                        style={{ width: 70 }}
                        onChange={(v) =>
                          update(record.id, "taxType", v)
                        }
                        options={[
                          { label: "%", value: "%" },
                          { label: "Fixed", value: "fixed" },
                        ]}
                      />
                    ),

                    // ----------- Tax Value -----------
                    taxValue: (
                      <InputNumber
                        min={0}
                        value={safeNumber(record.taxValue, 0)}
                        parser={faToEn}
                        onChange={(v) => {
                          const val = safeNumber(v, 0);

                          if (
                            record.taxType === "percent" &&
                            val > 100
                          ) {
                            api.error({
                              placement: "top",
                              message: "خطا",
                              description:
                                "درصد مالیات نمی‌تواند بیشتر از 100 باشد",
                            });
                            update(record.id, "taxValue", 100);
                            return;
                          }

                          update(record.id, "taxValue", val);
                        }}
                      />
                    ),
                  },
                ]}
                columns={[
                  ...(flags.showCustomField?[

                    {
                      title: customFieldName,
                      dataIndex: "note",
                      align: "center",
                    },
                  ]:[]),
                  ...(flags.showDiscount?[
                    ...(flags.showDiscountAmount?[

                      {
                        title: "Discount Amount",
                        dataIndex: "discountAmount",
                        align: "center",
                        width: 100,
                      },
                    ]:[]),
                    ...(flags.showDiscountPercent?[

                      {
                        title: "Discount %",
                        dataIndex: "discountPercent",
                        align: "center",
                        width: 100,
                      },
                    ]:[]),
                  ]:[]),

                  ...(flags.showTax?[

                    // ----------- Tax Type Column -----------
                    {
                      title: "Tax Type",
                      dataIndex: "taxType",
                      align: "center",
                      width: 60,
                    },
                    
                    // ----------- Tax Value Column -----------
                    {
                      title: "Tax Value",
                      dataIndex: "taxValue",
                      align: "center",
                      width: 60,
                    },
                  ]:[]),
                  ...(flags.showBuyCurrency?[

                    // ----------- Buy currency Type Column -----------
                    {
                      title: "Buy currency Type",
                      dataIndex: "BuyCurrencyType",
                      align: "center",
                      width: 100,
                      render:(_,record)=>(
                      <Select style={{width:"100%"}}>
                      <Option values="AFG">
                      AFG
                      </Option>
                      <Option values="USD">
                      USD
                      </Option>
                      </Select>
                    )
                  },
                ]:[]),


                ...(flags.showSellCurrency?[

                  // ----------- Sell currency Column -----------
                  {
                    title: "Sell currency Type",
                    dataIndex: "BuycurrencyType",
                    align: "center",
                    width: 100,
                    render:(_,record)=>(
                      <Select style={{width:"100%"}}>
                      <Option values="AFG">
                      AFG
                      </Option>
                      <Option values="USD">
                      USD
                      </Option>
                      </Select>
                    )
                  },
                ]:[]),
...(flags.showBuyUnit?[

  {
    title: "Buy Unit",
    align: "center",
    width: 80,
                    render: (_, record) => (
                      <Select
                        value={
                          unitOptions.includes(record.unit)
                            ? record.unit
                            : undefined
                          }
                          style={{ width: 70 }}
                          onChange={(v) =>
                            update(record.id, "unit", v)
                        }
                        options={unitOptions.map((u) => ({
                          label: u,
                          value: u,
                        }))}
                        />
                      ),
                    },
                  ]:[]),
                    ...(flags.showSellUnit?[

                      {
                        title: "Sell Unit",
                        align: "center",
                        width: 80,
                        render: (_, record) => (
                          <Select
                          value={
                            unitOptions.includes(record.unit)
                            ? record.unit
                            : undefined
                          }
                        style={{ width: 70 }}
                        onChange={(v) =>
                          update(record.id, "unit", v)
                        }
                        options={unitOptions.map((u) => ({
                          label: u,
                          value: u,
                        }))}
                        />
                      ),
                    },
                  ]:[]),
                 

                    {
                      title:"action",
                      align:"center",
                      width:80,
                      render:(_,record)=>(
                        <Button type="primary">
                        Pre Buy
                      </Button>
                    )
                  }
              
                ]}
              />
            </div>
          ),
          
          rowExpandable: () => true,
        }}
      />
    </div>
  );
}

export default React.memo(SaleAmount);
