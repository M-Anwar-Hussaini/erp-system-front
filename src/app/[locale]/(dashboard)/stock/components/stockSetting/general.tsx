// @ts-nocheck
"use client";
// @ts-nocheck

import { useState, useEffect, useMemo } from "react";
import { Card, Form, Input, Select, Switch, Button, Collapse, Space, Divider } from "antd";

const { Panel } = Collapse;

// =============================
// Warehouse Types & Prefixes
// =============================
const WAREHOUSE_TYPES = {
  raw: { label: "Raw Material", prefix: "RM" },
  wip: { label: "Work In Progress", prefix: "WIP" },
  finished: { label: "Finished Goods", prefix: "FG" },
  consumable: { label: "Consumables / Packaging", prefix: "CON" },
  trading: { label: "Trading / Purchase", prefix: "TRD" },
  transit: { label: "Transit / Quarantine", prefix: "TRN" },
  service: { label: "Service / Equipment", prefix: "SRV" },
  custom: { label: "Custom", prefix: "CUS" },
};

// =============================
// Default Warehouses
// =============================
const DEFAULT_WAREHOUSES = [
  { type: "raw", name: "Raw Material Warehouse", address: "123 Raw Material St." },
  { type: "wip", name: "Work In Progress Warehouse", address: "456 WIP Ave." },
  { type: "finished", name: "Finished Goods Warehouse", address: "789 Finished Blvd." },
  { type: "consumable", name: "Consumables / Packaging Warehouse", address: "321 Packaging Rd." },
  { type: "trading", name: "Trading / Purchase Warehouse", address: "654 Trading St." },
  { type: "transit", name: "Transit / Quarantine Warehouse", address: "987 Transit Ln." },
  { type: "service", name: "Service / Equipment Warehouse", address: "159 Service Way" },
];

// =============================
// Auto Code Generator
// =============================
function generateWarehouseCode(type, existingCodes = []) {
  if (!type || !WAREHOUSE_TYPES[type]) return "";

  const prefix = WAREHOUSE_TYPES[type].prefix;

  const related = existingCodes.filter((c) => c.startsWith(prefix));
  const numbers = related.map((c) => {
    const parts = c.split("-");
    return Number(parts[1]) || 0;
  });

  const nextNumber = numbers.length ? Math.max(...numbers) + 1 : 1;

  return `${prefix}-${String(nextNumber).padStart(4, "0")}`;
}

// =============================
// Warehouse Manager Component
// =============================
export default function WarehouseManager({ onSubmit }) {
  const [warehouses, setWarehouses] = useState([]);
  const [form] = Form.useForm();

  // Initialize default warehouses
  useEffect(() => {
    const initialized = DEFAULT_WAREHOUSES.map((wh) => ({
      ...wh,
      code: generateWarehouseCode(wh.type, []),
      isBinEnabled: false,
      allowProduction: false,
      allowSales: false,
      allowPurchase: false,
      active: true,
      isDefault: true,
    }));
    setWarehouses(initialized);
  }, []);

  const existingCodes = useMemo(() => warehouses.map((w) => w.code), [warehouses]);

  // Add new custom warehouse
  const addWarehouse = () => {
    const newWarehouse = {
      type: "custom",
      name: "",
      address: "",
      code: generateWarehouseCode("custom", existingCodes),
      isBinEnabled: false,
      allowProduction: false,
      allowSales: false,
      allowPurchase: false,
      active: true,
      isDefault: false,
    };
    setWarehouses([...warehouses, newWarehouse]);
  };

  const updateWarehouse = (index, field, value) => {
    const list = [...warehouses];
    list[index][field] = value;

    // Auto-update code if type changes for custom warehouses
    if (field === "type" && !list[index].isDefault) {
      list[index].code = generateWarehouseCode(value, existingCodes);
    }

    setWarehouses(list);
  };

  const handleSubmit = () => {
    if (onSubmit) onSubmit(warehouses);
  };

  return (
    <Card title="Warehouse Management" variant={true}>
      <Collapse accordion>
        {warehouses.map((wh, index) => (
          <Panel key={index} header={`${wh.name || "New Warehouse"} (${wh.type})`}>
            <div className="grid grid-cols-4 gap-5">
              
              <Form.Item label="Code">
                <Input value={wh.code} disabled />
              </Form.Item>

              <Form.Item label="Type">
                <Select
                  value={wh.type}
                  disabled={wh.isDefault} // Lock default warehouse type
                  onChange={(val) => updateWarehouse(index, "type", val)}
                >
                  {Object.entries(WAREHOUSE_TYPES).map(([key, val]) => (
                    <Select.Option key={key} value={key}>
                      {val.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>


              <Form.Item label="Name" required extra={wh.isDefault ? "Default warehouse name cannot be changed" : ""}
              error={wh.name ? "" : "Warehouse name is required"}
              >
                <Input
                  value={wh.name}
                  disabled={wh.isDefault}
                  onChange={(e) => updateWarehouse(index, "name", e.target.value)}
                  placeholder="Enter warehouse name"
                />
              </Form.Item>

              <Form.Item label="Address">
                <Input
                  value={wh.address}
                  onChange={(e) => updateWarehouse(index, "address", e.target.value)}
                  placeholder="Enter warehouse address"
                />
              </Form.Item>

              <Form.Item label="Allow Production">
                <Switch
                  checked={wh.allowProduction}
                  onChange={(val) => updateWarehouse(index, "allowProduction", val)}
                />
              </Form.Item>

              <Form.Item label="Allow Sales">
                <Switch
                  checked={wh.allowSales}
                  onChange={(val) => updateWarehouse(index, "allowSales", val)}
                />
              </Form.Item>

              <Form.Item label="Allow Purchase">
                <Switch
                  checked={wh.allowPurchase}
                  onChange={(val) => updateWarehouse(index, "allowPurchase", val)}
                />
              </Form.Item>

              <Form.Item label="Enable Bin Location">
                <Switch
                  checked={wh.isBinEnabled}
                  onChange={(val) => updateWarehouse(index, "isBinEnabled", val)}
                />
              </Form.Item>

              <Form.Item label="Active">
                <Switch
                  checked={wh.active}
                  onChange={(val) => updateWarehouse(index, "active", val)}
                />
              </Form.Item>
            </div>
          </Panel>
        ))}
      </Collapse>

      <Button type="dashed" style={{ marginTop: 16 }} onClick={addWarehouse}>
        Add New Warehouse
      </Button>

      <Button type="primary" style={{ marginTop: 16, marginLeft: 8 }} onClick={handleSubmit}>
        Save Warehouses
      </Button>
    </Card>
  );
}