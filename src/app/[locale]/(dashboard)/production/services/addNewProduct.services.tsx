// @ts-nocheck
"use client";
// @ts-nocheck

import React, { useRef, useState } from "react";
import {
  Form,
  Input,
  Select,
  Button,
  Divider,
  Row,
  Col,
  Space,
  Popconfirm,
  Collapse,
  DatePicker,
  Switch,
} from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useAppTranslations } from '@/hooks/use-app-translations';
import { Trash2Icon } from "lucide-react";

export default function AddNewProductServices() {
  const { darkmode, t } = useAppTranslations();
  const [form] = Form.useForm();
  const [expireDateFlag,setexpireDateFlag]=useState(true)

  const [current, setCurrent] = useState(0);
  const [costPrice, setCostPrice] = useState(0);

  /* ---------- Stage options ---------- */
  const [stageName, setStageName] = useState([]);

  /* ---------- Group options ---------- */
  const [groups, setGroups] = useState(["نانوایی"]);
  const [newGroup, setNewGroup] = useState("");
  const groupInputRef = useRef(null);

  /* ---------- Unit options ---------- */
  const [units, setUnits] = useState(
    Array.from(new Set(Object.values(t.units)))
  );
  const [newUnit, setNewUnit] = useState("");
  const unitInputRef = useRef(null);

  const materialOptions = [
    { name: "Flour", price: 20 },
    { name: "Sugar", price: 15 },
    { name: "Oil", price: 30 },
    { name: "Water", price: 5 },
    { name: "Salt", price: 10 },
    { name: "Plastic", price: 25 },
    { name: "Label", price: 8 },
  ];

  /* ---------- Helpers ---------- */
  const addGroupOption = (e) => {
    e.preventDefault();
    if (!newGroup.trim()) return;
    setGroups((p) => [...p, newGroup.trim()]);
    setNewGroup("");
    setTimeout(() => groupInputRef.current?.focus(), 0);
  };

  const addUnitOption = (e) => {
    e.preventDefault();
    if (!newUnit.trim()) return;
    setUnits((p) => [...p, newUnit.trim()]);
    setNewUnit("");
    setTimeout(() => unitInputRef.current?.focus(), 0);
  };

  // Calculate cost price with waste %
  const calculateCost = (stages) => {
    const total = stages.reduce((sum, stage) => {
      if (!stage?.items) return sum;

      return (
        sum +
        stage.items.reduce((s, item) => {
          const mat = materialOptions.find((m) => m.name === item.material);
          const qty = Number(item.qty) || 0;
          const wastePercent = Number(item.wastePercent) || 0;
          const effectiveQty = qty * (1 + wastePercent / 100);
          return mat ? s + mat.price * effectiveQty : s;
        }, 0)
      );
    }, 0);

    const fixed = Number(total.toFixed(2));
    setCostPrice(fixed);
    form.setFieldValue("costPrice", fixed);
  };

  /* ---------- Steps ---------- */
  const steps = [
    // Step 1: Product Info
    {
      title: t.productInfo,
      content: (
        <>
          <Form.Item
            label={t.productName}
            name="productName"
            rules={[{ required: true }]}
          >
            <Input
              ref={groupInputRef}
              onChange={(e) => setNewGroup(e.target.value)}
            />
          </Form.Item>

          <Form.Item label={t.group} name="group" rules={[{ required: true }]}>
            <Select
              popupRender={(menu) => (
                <>
                  {menu}
                  <Divider />
                  <Space className="w-full px-2 pb-2">
                    <Input
                      ref={groupInputRef}
                      value={newGroup}
                      onChange={(e) => setNewGroup(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                      placeholder={t.add}
                    />
                    <Button icon={<PlusOutlined />} onClick={addGroupOption}>
                      {t.add}
                    </Button>
                  </Space>
                </>
              )}
              options={groups.map((g) => ({ label: g, value: g }))}
            />
          </Form.Item>

          <Form.Item label={t.unit} name="unit" rules={[{ required: true }]}>
            <Select
              placeholder={t.unit}
              popupRender={(menu) => (
                <>
                  {menu}
                  <Divider />
                  <Space className="w-full px-2 pb-2">
                    <Input
                      ref={unitInputRef}
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                      placeholder={t.add}
                    />
                    <Button icon={<PlusOutlined />} onClick={addUnitOption}>
                      {t.add}
                    </Button>
                  </Space>
                </>
              )}
              options={units.map((u) => ({ label: u, value: u }))}
            />
          </Form.Item>

          <Form.Item
            label={t.quantity}
            name="quantity"
            rules={[{ required: true }]}
          >
            <Input type="number" placeholder={t.quantity} />
          </Form.Item>
        </>
      ),
    },

    // Step 2: Stages & Materials
    {
      title: t.stages,
      content: (
        <Form.List name="stages">
          {(stageFields, { add: addStage, remove: removeStage }) => (
            <>
              <h3 className="mb-3 text-center text-gray-400">{t.stagesInfo}</h3>
              <Collapse
                accordion
                items={stageFields.map(({ key, name: stageIndex }) => ({
                  key,
                  label: stageName[stageIndex],
                  extra: (
                    <Popconfirm
                      title={t.deleteStage}
                      onConfirm={() => removeStage(stageIndex)}
                    >
                      <DeleteOutlined className="text-red-500" />
                    </Popconfirm>
                  ),
                  children: (
                    <Form.List name={[stageIndex, "items"]}>
                      {(itemFields, { add, remove }) => {
                        return (
                          <>
                            <Input
                              placeholder={t.stageName}
                              style={{ width: "100%", marginBottom: 16 }}
                              onChange={(e) =>
                                setStageName((prev) => {
                                  const newStageName = [...prev];
                                  newStageName[stageIndex] = e.target.value;
                                  return newStageName;
                                })
                              }
                            />

                            {itemFields.map(({ key, name: itemIndex }) => {
                              return (
                                <Row
                                  key={key}
                                  gutter={8}
                                  align="center"
                                  className="mb-2"
                                >
                                  <Col md={5}>
                                    <Form.Item
                                      name={[itemIndex, "material"]}
                                      rules={[{ required: true }]}
                                    >
                                      <Select
                                        placeholder={t.selectMaterial}
                                        options={materialOptions.map((m) => ({
                                          value: m.name,
                                          label: `${m.name} ($${m.price})`,
                                        }))}
                                      />
                                    </Form.Item>
                                  </Col>

                                  <Col md={5}>
                                    <Form.Item
                                      name={[itemIndex, "qty"]}
                                      rules={[{ required: true }]}
                                    >
                                      <Input type="number" placeholder={t.quantity} />
                                    </Form.Item>
                                  </Col>

                                  <Col md={5}>
                                    <Form.Item
                                      name={[itemIndex, "unit"]}
                                      rules={[{ required: true }]}
                                    >
                                      <Select
                                        placeholder={t.unit}
                                        options={units.map((u) => ({
                                          label: u,
                                          value: u,
                                        }))}
                                      />
                                    </Form.Item>
                                  </Col>

                                  <Col md={5}>
                                    <Form.Item
                                      name={[itemIndex, "wastePercent"]}
                                      rules={[{ required: false }]}
                                     
                                    >
                                      <Input
                                        type="number"
                                        min={0}
                                        max={100}
                                        placeholder=" فیصدی ضایعات "
                                      />
                                    </Form.Item>
                                  </Col>

                                  <Col md={2}>
                                    <Popconfirm
                                      title={t.delete}
                                      onConfirm={() => remove(itemIndex)}
                                    >
                                      <Trash2Icon
                                        size={20}
                                        className="text-red-400 cursor-pointer mt-1"
                                      />
                                    </Popconfirm>
                                  </Col>
                                </Row>
                              );
                            })}

                            <Button
                              type="dashed"
                              block
                              icon={<PlusOutlined />}
                              onClick={() => add()}
                            >
                              {t.addMaterial}
                            </Button>
                          </>
                        );
                      }}
                    </Form.List>
                  ),
                }))}
              />
              <Divider />
              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() => addStage({ items: [{}] })}
              >
                {t.addStage}
              </Button>
            </>
          )}
        </Form.List>
      ),
    },

    // Step 3: Cost & Selling Price
    {
      title: t.save,
      content: (
        <>
          <Form.Item
            label={t.autoCostPrice}
            name="costPrice"
            rules={[{ required: true }]}
          >
            <Input type="number" />
          </Form.Item>

          <Form.Item
            label={t.sellingPrice}
            name="sellingPrice"
            rules={[{ required: true }]}
          >
            <Input type="number" placeholder={t.placeholders.examplePrice} />
          </Form.Item>

          <Divider />

              <Form.Item
                label="این محصول تاریخ انقضا دارد؟"
                name="NoExpiredDate"
                rules={[{ required: false }]}
                >
                    <Switch  checkedChildren="بلی" unCheckedChildren="نخیر" 
                    onChange={()=>setexpireDateFlag(!expireDateFlag)}
                    defaultChecked />
  
              </Form.Item>

              {expireDateFlag &&(

                <Form.Item
                label={t.expiredDate}
                name="expiredDate"
                rules={[{ required: false }]}
                >
                  <DatePicker  format={'YYYY/MM'} picker="month" style={{ width: '100%' }} />
  
              </Form.Item>
                )}
             
        

           
        </>
      ),
    },
  ];

  return {
    steps,
    current,
    setCurrent,
    costPrice,
    calculateCost,
    form,
    darkmode,
    t,
  };
}
