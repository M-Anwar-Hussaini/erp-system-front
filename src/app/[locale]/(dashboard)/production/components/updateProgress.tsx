// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState } from 'react';
import {
  Modal,
  Form,
  Select,
  InputNumber,
  ConfigProvider,
  theme as antdTheme,
} from 'antd';
import { useAppTranslations } from '@/hooks/use-app-translations';
const { defaultAlgorithm, darkAlgorithm } = antdTheme;

export default function UpdateProgress({productions, setProductions,updateOpen, setUpdateOpen,updateForm,messageApi}) {
  const { darkmode, t } = useAppTranslations();




  const onUpdate = (values) => {
    let finishedProduct = null;
    setProductions((prev) =>
      prev
        .map((p) => {
          if (p.id === values.productId) {
            const updatedProduced = values.produced;
            if (updatedProduced >= p.target) {
              finishedProduct = p;
              return null;
            }
            return { ...p, produced: updatedProduced };
          }
          return p;
        })
        .filter(Boolean)
    );

    if (finishedProduct) {
      messageApi.success(
        `${finishedProduct.name} ${t.productionFinished || 'production finished'}`
      );
    }

    setUpdateOpen(false);
    updateForm.resetFields();
  };



 

  



  /* ================= Render ================= */
  return (
    <ConfigProvider
      theme={{
        algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: '#2563eb', borderRadius: 12 },
      }}
    >
        <Modal
          title={t.updateProduction}
          open={updateOpen}
          onCancel={() => setUpdateOpen(false)}
          onOk={() => updateForm.submit()}
          destroyOnHidden
        >
          <Form form={updateForm} layout="vertical" onFinish={onUpdate}>
            <Form.Item name="productId" label={t.selectProduct} rules={[{ required: true }]}>
              <Select
                options={productions.map((p) => ({ value: p.id, label: `${p.name} (${p.unit})` }))}
              />
            </Form.Item>

            <Form.Item
              name="produced"
              label={t.addProducedUnits}
              rules={[
                { required: true, message: t.enterProducedUnits },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    const productId = getFieldValue('productId');
                    const product = productions.find((p) => p.id === productId);
                    if (!product) return Promise.resolve();
                    if (value > product.target) {
                      return Promise.reject(new Error(t.producedCannotExceedTarget.replace('{target}', product.target)));
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Form>
        </Modal>
    </ConfigProvider>
  );
}
