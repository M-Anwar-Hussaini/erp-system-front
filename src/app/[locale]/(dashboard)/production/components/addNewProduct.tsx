// @ts-nocheck
"use client";
// @ts-nocheck

import React from "react";
import {
  Modal,
  Form,
  Button,
  Divider,
  message,
  Steps,
  ConfigProvider,
  theme as antdTheme,
} from "antd";
import addNewProductServices from "../services/addNewProduct.services";

const { defaultAlgorithm, darkAlgorithm } = antdTheme;
// buyPageFlag = this flag use to show that this related to  buy page not production page
export default function AddNewProduct({ onClose, onSave , messageApi="", 

  setProductions={},
  buyPageFlag=false,addOpen=true,setAddOpen={}}) {
  const {
    steps,
    
    current,
    setCurrent,
    costPrice,
    calculateCost,
    form,
    darkmode,
    t,
  } = addNewProductServices();

  return (
    <ConfigProvider
      theme={{
        algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
      }}
    >
      <Modal
        open={addOpen}
        onCancel={onClose}
        footer={null}
        width="100%"
        style={{ maxWidth: 880 }}
      >
        <Form
          form={form}
          layout="vertical"
          className="py-5"
          initialValues={{
            stages: [
              {
                stageName: "",
                items: [{}],
              },
            ],
          }}
          onValuesChange={(_, v) => {
            if (v.stages) {
              calculateCost(v.stages);
            }
          }}
          onFinish={(v) => {
            console.log("add new product:", v);
            onSave({ ...v, costPrice });
            message.success(t.savedSuccessfully);
            onClose();
          }}
        >
          <div className="h-10"></div>
          <Steps
            current={current}
            items={steps.map((s) => ({
              title: s.title,
            }))}
          />

          <Divider />

          {steps.map((step, index) => (
            <div key={index} hidden={current !== index}>
              {step.content}
            </div>
          ))}

          <div className="flex justify-end gap-2 pt-4">
            {current > 0 && (
              <Button onClick={() => setCurrent((c) => c - 1)}>
                {t.previous}
              </Button>
            )}
            {current < steps.length - 1 && (
              <Button type="primary" onClick={() => setCurrent((c) => c + 1)}>
                {t.next}
              </Button>
            )}
            {current === steps.length - 1 && (
              <Button type="primary" htmlType="submit">
                {t.save}
              </Button>
            )}
            <Button onClick={onClose}>{t.cancel}</Button>
          </div>
        </Form>
      </Modal>
    </ConfigProvider>
  );
}
