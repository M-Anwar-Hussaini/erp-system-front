// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Trash } from "lucide-react";
import { Table, Input, InputNumber, Select, Button, notification } from "antd";
import { useAppTranslations } from '@/hooks/use-app-translations';
import faToEn from "@/services/helper";
const { TextArea } = Input;
import Presalsemodal from "../preSellModel";
import PreSalesPage from "../../pages/PreSalepage";
import useSellAmountLogic from "../../services/sellPageService/sellAmountServices"
function SaleAmount({
  setselectCustomerflg=true,
  record=[],
  selectedProduct=[],
  setTotalPurchase=[],
  items=[],
  setItems=[],
  setshowSellAmountModel=[],
  productData=[],
  preSaleFlag=false,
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
} = useSellAmountLogic({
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
        className="max-h-130   overflow-y-auto h-100

    [&::-webkit-scrollbar]:w-1.5

    [&::-webkit-scrollbar-thumb]:rounded-full
    [&::-webkit-scrollbar-thumb]:bg-gray-400
    hover:[&::-webkit-scrollbar-thumb]:bg-gray-500

    [&::-webkit-scrollbar-track]:bg-transparent"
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
                              title: "خطا",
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
                        onBlur={(e) => {
                          const val = safeNumber(
                            Number(faToEn(e.target.value)),
                            0,
                          );

                          if (val > 100) {
                            api.error({
                              placement: "top",
                              title: "خطا",
                              description:
                                "درصد تخفیف نمی‌تواند بیشتر از 100 باشد",
                            });
                            update(record.id, "discountPercent", 100);
                          }
                        }}
                      />
                    ),
                  },
                ]}
                columns={[
                  ...(flags.showCustomField
                    ? [
                        {
                          title: customFieldName,
                          dataIndex: "note",
                          align: "center",
                        },
                      ]
                    : []),
               
                  {
                    title: "Discount Amount",
                    dataIndex: "discountAmount",
                    align: "center",
                    width: 180,
                  },
                  {
                    title: "Discount %",
                    dataIndex: "discountPercent",
                    align: "center",
                    width: 140,
                  },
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
