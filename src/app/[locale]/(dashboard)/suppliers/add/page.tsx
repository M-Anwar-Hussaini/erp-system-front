"use client";

import { Form, Button, Collapse, Space, Popconfirm, Divider, Spin } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useSyncExternalStore, useRef, useState } from "react";
import type { FormListFieldData } from "antd/es/form";
import PersonalInfo from "@/app/[locale]/(dashboard)/suppliers/components/PersonalInfo";
import BalanceField from "@/app/[locale]/(dashboard)/suppliers/components/BalanceField";

const STORAGE_KEY = "SuppliersFormData";

type SupplierDraft = {
  uid: string;
  firstName?: string;
  lastName?: string;
  [key: string]: unknown;
};

type SuppliersFormValues = {
  suppliers: SupplierDraft[];
};

function createEmptySupplier(): SupplierDraft {
  return { uid: crypto.randomUUID() };
}

function loadSuppliersDraft(): SupplierDraft[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [createEmptySupplier()];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as SupplierDraft[])
      : [createEmptySupplier()];
  } catch {
    return [createEmptySupplier()];
  }
}

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function AddSupplierFormContent() {
  const initialSuppliers = loadSuppliersDraft();
  const [supplierForm] = Form.useForm<SuppliersFormValues>();
  const [activeKeys, setActiveKeys] = useState<(string | number)[]>(() =>
    initialSuppliers.length ? [initialSuppliers.length - 1] : [0],
  );
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleValuesChange = (
    _: Partial<SuppliersFormValues>,
    allValues: SuppliersFormValues,
  ) => {
    if (!allValues.suppliers) return;

    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }

    saveTimeout.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allValues.suppliers));
    }, 1000);
  };

  const handleSubmit = (values: SuppliersFormValues) => {
    console.log("Final Submit:", values);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="flex justify-center">
      <Form
        form={supplierForm}
        layout="vertical"
        initialValues={{ suppliers: initialSuppliers }}
        onValuesChange={handleValuesChange}
        onFinish={handleSubmit}
      >
        <Form.List name="suppliers">
          {(fields, { add, remove }) => (
            <>
              <Collapse
                activeKey={activeKeys}
                onChange={(keys) =>
                  setActiveKeys(Array.isArray(keys) ? keys : [keys])
                }
                items={fields.map((field: FormListFieldData, index: number) => ({
                  key: field.name,
                  label: (
                    <Form.Item
                      noStyle
                      shouldUpdate={(prev, cur) =>
                        prev.suppliers?.[index]?.firstName !==
                          cur.suppliers?.[index]?.firstName ||
                        prev.suppliers?.[index]?.lastName !==
                          cur.suppliers?.[index]?.lastName
                      }
                    >
                      {({ getFieldValue }) => {
                        const firstName = getFieldValue([
                          "suppliers",
                          index,
                          "firstName",
                        ]) as string | undefined;
                        const lastName = getFieldValue([
                          "suppliers",
                          index,
                          "lastName",
                        ]) as string | undefined;

                        const full = [firstName, lastName]
                          .filter(Boolean)
                          .join(" ");

                        return full || `Supplier ${index + 1}`;
                      }}
                    </Form.Item>
                  ),
                  extra:
                    fields.length > 1 ? (
                      <Popconfirm
                        title="Delete this supplier?"
                        onConfirm={(e) => {
                          e?.stopPropagation();
                          remove(field.name);
                          setActiveKeys((prev) =>
                            prev.filter((k) => k !== field.name),
                          );
                        }}
                        onCancel={(e) => e?.stopPropagation()}
                      >
                        <DeleteOutlined
                          style={{ color: "red" }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Popconfirm>
                    ) : null,
                  children: (
                    <>
                      <PersonalInfo field={field} />
                      <Divider />
                      <BalanceField field={field} />
                    </>
                  ),
                }))}
              />

              <Space
                style={{
                  marginTop: 16,
                  display: "flex",
                  justifyContent: "space-between",
                  width: "100%",
                }}
              >
                <div className="flex gap-3">
                  <Button
                    icon={<PlusOutlined />}
                    onClick={() => {
                      add(createEmptySupplier());
                      const current =
                        supplierForm.getFieldValue("suppliers") ?? [];
                      setActiveKeys([current.length - 1]);
                    }}
                  >
                    Add Supplier
                  </Button>

                  <Popconfirm
                    title="Reset all suppliers?"
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() => {
                      const fresh = [createEmptySupplier()];
                      supplierForm.setFieldsValue({ suppliers: fresh });
                      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
                      setActiveKeys([0]);
                    }}
                  >
                    <Button danger>Reset All</Button>
                  </Popconfirm>
                </div>

                <Button type="primary" htmlType="submit">
                  Submit
                </Button>
              </Space>
            </>
          )}
        </Form.List>
      </Form>
    </div>
  );
}

export default function AddSupplierForm() {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className="flex justify-center py-12">
        <Spin />
      </div>
    );
  }

  return <AddSupplierFormContent />;
}
