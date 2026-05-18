// @ts-nocheck
"use client";
// @ts-nocheck

import React,{ useState  } from "react";
import {
  Drawer,
  Tabs,
  Button,
  InputNumber,
  Select,
  DatePicker,
  notification,
  Typography,

} from "antd";



import { useDispatch } from "react-redux";
import {  setPreSaleID } from "@/store/slices/preSale";

const { Text } = Typography;

 function PreSaleDrawer({
  id,
  visible,
  setVisible,
  initialStock = 0,
  product = {}, // { id, name, sku, imageUrl, stock }
  suppliers = [], // [{ id, name }]
}) {



  const dispatch = useDispatch();

  const [tabKey, setTabKey] = useState("preSale");

  // ----------------- پیش‌فروش -----------------
  const [preSaleQty, setPreSaleQty] = useState(1);
  const [preSaleDate, setPreSaleDate] = useState(null);

  // ----------------- افزودن محصول -----------------
  const [addProductQty, setAddProductQty] = useState(1);
  const [addProductUnit, setAddProductUnit] = useState("عدد");
  const [addProductSource, setAddProductSource] = useState("purchase"); // purchase | production
  const [addProductWarehouse, setAddProductWarehouse] = useState("Main");
  const [addProductCost, setAddProductCost] = useState(0);
  const [addProductSupplier, setAddProductSupplier] = useState(null);

  const unitOptions = ["عدد", "بسته", "کیلو", "گرم", "لیتر"];
  const sourceOptions = [
    { label: "خرید برای موجودی", value: "purchase" },
    { label: "تولید جدید", value: "production" },
  ];
  const warehouseOptions = ["Main", "Warehouse A", "Warehouse B"];
  
  const closeDrawer = () => setVisible(false);

  const isPreSaleValid = preSaleQty > 0 && preSaleDate;

  // ----------------- پیش‌فروش submit -----------------
const handlePreSaleSubmit = () => {
  if (!isPreSaleValid) {
    notification.warning({
      title: "خطا",
      description: "لطفاً تعداد و تاریخ تحویل را وارد کنید",
      placement: "top",
    });
    return;
  }

  // ذخیره در Redux
  dispatch(setPreSaleID((id)));

  notification.success({
    title: "پیش‌فروش ثبت شد",
    placement: "top",
  });



  setPreSaleQty(1);
  setPreSaleDate(null);
  closeDrawer();
};


  // ----------------- افزودن محصول submit -----------------
  const handleAddProductSubmit = () => {
    if (
      addProductQty <= 0 ||
      (addProductSource === "purchase" &&
        (!addProductSupplier || addProductCost <= 0))
    ) {
      notification.warning({
        title: "خطا",
        description: "لطفاً همه فیلدهای ضروری را پر کنید",
        placement: "topRight",
      });
      return;
    }

  

    notification.success({
      title: "موجودی افزایش یافت",
      placement: "topRight",
    });

    setAddProductQty(1);
    setAddProductUnit("عدد");
    setAddProductSource("purchase");
    setAddProductWarehouse("Main");
    setAddProductCost(0);
    setAddProductSupplier(null);
    setVisible(false);

  };

  const preSaleDisabled = initialStock > 0;

  return (
    <Drawer
      title={
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div>
            <Text strong>{product.name}</Text>
            <br />
            <Text type="secondary">SKU: {product.sku}</Text>
            <br />
            <Text type="secondary">موجودی فعلی: {initialStock}</Text>
          </div>
        </div>
      }
      placement="right"
      size={500}
      onClose={closeDrawer}
      open={visible}
      style={{ padding: 24 }}
      zIndex={1200}
    >
      <Tabs activeKey={tabKey} onChange={setTabKey} type="card">
        {/* -------------------- تب پیش فروش -------------------- */}
        <items
          tab={<Text type={preSaleDisabled ? "secondary" : "danger"}>پیش فروش</Text>}
          key="preSale"
          disabled={preSaleDisabled}
        >
          <div style={{ marginBottom: 16 }}>
            <label>تعداد پیش فروش</label>
            <InputNumber
              min={1}
              value={preSaleQty}
              onChange={setPreSaleQty}
              style={{ width: "100%" }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label>تاریخ تحویل</label>
            <DatePicker
              value={preSaleDate}
              onChange={setPreSaleDate}
              style={{ width: "100%" }}
            />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button
              type="primary"
              disabled={!isPreSaleValid}
              onClick={handlePreSaleSubmit}
              style={{ flex: 1 }}
            >
              ذخیره
            </Button>
            <Button onClick={closeDrawer} style={{ flex: 1 }}>
              کنسل
            </Button>
          </div>
        </items>

        {/* -------------------- تب افزودن محصول -------------------- */}
        <items tab="افزودن محصول" key="addProduct">
          <div style={{ marginBottom: 16 }}>
            <label>تعداد</label>
            <InputNumber
              min={1}
              value={addProductQty}
              onChange={setAddProductQty}
              style={{ width: "100%" }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label>واحد</label>
            <Select
              value={addProductUnit}
              onChange={setAddProductUnit}
              options={unitOptions.map((u) => ({ label: u, value: u }))}
              style={{ width: "100%" }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label>منبع محصول</label>
            <Select
              value={addProductSource}
              onChange={setAddProductSource}
              options={sourceOptions}
              style={{ width: "100%" }}
            />
          </div>

          {addProductSource === "purchase" && (
            <>
              <div style={{ marginBottom: 16 }}>
                <label>قیمت خرید</label>
                <InputNumber
                  min={0}
                  value={addProductCost}
                  onChange={setAddProductCost}
                  style={{ width: "100%" }}
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label>تامین‌کننده</label>
                <Select
                  value={addProductSupplier}
                  onChange={setAddProductSupplier}
                  options={suppliers.map((s) => ({
                    label: s.name,
                    value: s.id,
                  }))}
                  style={{ width: "100%" }}
                />
              </div>
            </>
          )}

          <div style={{ marginBottom: 16 }}>
            <label>انبار مقصد</label>
            <Select
              value={addProductWarehouse}
              onChange={setAddProductWarehouse}
              options={warehouseOptions.map((w) => ({ label: w, value: w }))}
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <Button
              type="primary"
              onClick={handleAddProductSubmit}
              style={{ flex: 1 }}
            >
              ذخیره
            </Button>
            <Button onClick={closeDrawer} style={{ flex: 1 }}>
              برگشت
            </Button>
          </div>
        </items>
      </Tabs>
    </Drawer>
  );
}

export default React.memo(PreSaleDrawer)