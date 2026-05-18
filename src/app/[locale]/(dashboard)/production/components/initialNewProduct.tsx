// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState } from 'react';
import {
  Modal,
  Form,
  Select,
  DatePicker,
  InputNumber,
  ConfigProvider,
  theme as antdTheme,
} from 'antd';
import dayjs from 'dayjs';
import { useAppTranslations } from '@/hooks/use-app-translations';

const { RangePicker } = DatePicker;
const { defaultAlgorithm, darkAlgorithm } = antdTheme;

export default function InitialNewProduct({addOpen, setAddOpen,setProductions,messageApi}) {
  const { darkmode, t } = useAppTranslations();


  const [addForm] = Form.useForm();

  const availableProducts = ['Product A', 'Product B', 'Product C', 'Product D'];


  const materialStock = {
    'Product A': 50,
    'Product B': 20,
    'Product C': 100,
    'Product D': 30,
  };

  const requiredMaterials = {
    'Product A': 5,
    'Product B': 2,
    'Product C': 10,
    'Product D': 3,
  };

  /* ================= Helpers ================= */
 

  const checkMaterials = (product, target) => {
    const need = requiredMaterials[product] * target;
    const have = materialStock[product] || 0;
    if (need > have) {
      messageApi.error(t.notEnoughMaterial || 'Not enough material');
      return false;
    }
    return true;
  };

  const disabledDate = (current) => current && current < dayjs().startOf('day');

  /* ================= Actions ================= */
  const onAdd = (values) => {
    const [start, end] = values.timeRange;
    if (!checkMaterials(values.name, values.target)) return;

    setProductions((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        name: values.name,
        unit: values.unit,
        target: values.target,
        produced: 0,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      },
    ]);
    setAddOpen(false);
    addForm.resetFields();
  };



 




  /* ================= Render ================= */
  return (
    <ConfigProvider
      theme={{
        algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: '#2563eb', borderRadius: 12 },
      }}
    >

        {/* Add Modal */}
        <Modal
          title={t.addNewProduct}
          open={addOpen}
          onCancel={() => setAddOpen(false)}
          onOk={() => addForm.submit()}
          destroyOnHidden
        >
          <Form form={addForm} layout="vertical" onFinish={onAdd}>
            <Form.Item name="name" label={t.selectProduct} rules={[{ required: true }]}>
              <Select options={availableProducts.map((p) => ({ value: p }))} />
            </Form.Item>

      

            <Form.Item name="target" label={t.target} rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="timeRange" label={t.productionTime} rules={[{ required: true }]}>
              <RangePicker
                style={{ width: '100%' }}
                format="YYYY/MM/DD"
                disabledDate={disabledDate}
              />
            </Form.Item>
          </Form>
        </Modal>

  
    </ConfigProvider>
  );
}
