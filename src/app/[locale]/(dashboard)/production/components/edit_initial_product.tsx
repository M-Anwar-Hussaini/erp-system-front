// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useState } from "react";
import { useAppTranslations } from '@/hooks/use-app-translations';
import { Form, Input, Select, Button, Card, Divider, Space, Steps } from "antd";
import { PlusOutlined, DeleteOutlined, CloseOutlined } from "@ant-design/icons";

export default function EditInitialProduct({ product, onClose, onSave }) {
  const { darkmode, t } = useAppTranslations();
  const [form] = Form.useForm();
  const [current, setCurrent] = useState(0);

  const groupOptions = [
    t.groups.food,
    t.groups.beverage,
    t.groups.cleaning,
    t.groups.electronics,
  ];

  const unitOptions = [t.units.kg, t.units.liters, t.units.pieces, t.units.box];

  const materialOptions = [
    t.Materials.flour,
    t.Materials.sugar,
    t.Materials.oil,
    t.Materials.water,
    t.Materials.salt,
    t.Materials.plastic,
    t.Materials.label,
  ];

  const materialUnitOptions = [
    t.units.kg,
    t.units.gram,
    t.units.liter,
    t.units.meter,
    t.units.piece,
    t.units.box,
    t.units.pack,
  ];

  const handleNext = async () => {
    const fieldsPerStep = [
      ["name", "group", "unit"],
      ["materials"],
      ["sellingPrice"],
    ];

    try {
      await form.validateFields(fieldsPerStep[current]);
      setCurrent((prev) => prev + 1);
    } catch {}
  };

  const handlePrev = () => setCurrent((prev) => prev - 1);

  const handleFinish = (values) => {
    const finalProduct = { ...values };

    if (values.materials) {
      values.materials.forEach((m, i) => {
        finalProduct[`material${i + 1}`] = m.name;
        finalProduct[`material${i + 1}Qty`] = `${m.qty}${m.unit || ""}`;
      });
      delete finalProduct.materials;
    }

    onSave(finalProduct);
    onClose();
  };

  const steps = [
    {
      title: t.start,
      content: (
        <>
          <Form.Item
            label={t.productName}
            name="name"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label={t.group} name="group" rules={[{ required: true }]}>
            <Select
              options={groupOptions.map((g) => ({
                value: g,
                label: g,
              }))}
            />
          </Form.Item>

          <Form.Item label={t.unit} name="unit" rules={[{ required: true }]}>
            <Select
              options={unitOptions.map((u) => ({
                value: u,
                label: u,
              }))}
            />
          </Form.Item>
        </>
      ),
    },
    {
      title: t.meterials,
      content: (
        <Form.List name="materials">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name }) => (
                <Space
                  key={key}
                  align="baseline"
                  style={{ display: "flex", marginBottom: 8 }}
                >
                  <Form.Item name={[name, "name"]} rules={[{ required: true }]}>
                    <Select
                      placeholder={t.selectMaterial}
                      options={materialOptions.map((m) => ({
                        value: m,
                        label: m,
                      }))}
                      style={{ width: 140 }}
                    />
                  </Form.Item>

                  <Form.Item name={[name, "qty"]} rules={[{ required: true }]}>
                    <Input type="number" style={{ width: 90 }} />
                  </Form.Item>

                  <Form.Item name={[name, "unit"]}>
                    <Select
                      placeholder={t.unit}
                      options={materialUnitOptions.map((u) => ({
                        value: u,
                        label: u,
                      }))}
                      style={{ width: 90 }}
                    />
                  </Form.Item>

                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => remove(name)}
                  />
                </Space>
              ))}

              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() => add()}
              >
                {t.add}
              </Button>
            </>
          )}
        </Form.List>
      ),
    },
    {
      title: t.finish,
      content: (
        <>
          <Form.Item label={t.costPrice} name="costPrice">
            <Input />
          </Form.Item>

          <Form.Item
            label={t.sellingPrice}
            name="sellingPrice"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
        </>
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
      <Card
        title={t.editProduct}
        className={`w-full max-w-lg max-h-[90vh] overflow-auto ${
          darkmode ? "bg-gray-900 text-gray-200" : "bg-white"
        }`}
        extra={
          <Button type="text" icon={<CloseOutlined />} onClick={onClose} />
        }
      >
        <Steps
          type="dot"
          size="small"
          current={current}
          items={steps.map((s) => ({ title: s.title }))}
        />

        <Divider />

        <Form
          form={form}
          layout="vertical"
          initialValues={{
            ...product,
            materials: product?.materials || [{}],
          }}
          onFinish={handleFinish}
        >
          {steps[current].content}

          <Divider />

          <div className="flex justify-between gap-3 ">
            <Button onClick={onClose}>{t.cancel}</Button>
            <div className="flex gap-3"> 
              {current > 0 && (
                <Button onClick={handlePrev}>{t.previous}</Button>
              )}
              {current == 1 && (
                <button
                  className="border border-blue-400 text-blue-400 rounded-md px-2 py-1 border-dashed cursor-pointer hover:bg-blue-400 hover:text-white"
                  onClick={handleNext}
                >
                  {t.skep}
                </button>
              )}

              {current < steps.length - 1 && (
                <Button type="primary" onClick={handleNext}>
                  {t.next}
                </Button>
              )}

              {current === steps.length - 1 && (
                <Button type="primary" htmlType="submit">
                  {t.save}
                </Button>
              )}
            </div>
          </div>
        </Form>
      </Card>
    </div>
  );
}
