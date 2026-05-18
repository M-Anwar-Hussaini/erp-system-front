// @ts-nocheck
'use client'
// @ts-nocheck

import React, { useEffect, useMemo, useState } from 'react'
import {
  Modal,
  Form,
  DatePicker,
  Input,
  Button,
  Alert,
  Typography,
  Descriptions,
  InputNumber,
  Row,
  Col
} from 'antd'
import dayjs from 'dayjs'

const { Text, Title } = Typography
const { TextArea } = Input

/**
 * EditAmountModal – Correct amount by creating an adjustment entry
 * Difference = New Amount - Original Amount
 * Creates TXN-XXX-ADJ with linked audit trail
 */
const EditAmountModal = ({ open, transaction, onClose, onSuccess }) => {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)
  const newAmount = Form.useWatch('newAmount', form)
  const originalAmount = Number(
    transaction?.adjustmentTo
      ? (transaction?.amount ?? 0)
      : (transaction?.originalAmount ?? transaction?.amount ?? 0)
  )
  const difference = useMemo(() => {
    const v = Number(newAmount)
    if (Number.isNaN(v)) return null
    return v - originalAmount
  }, [newAmount, originalAmount])

  const disabled =
    !transaction ||
    (transaction.status !== 'Posted' && !transaction.adjustmentTo) ||
    transaction.periodStatus === 'Closed' ||
    transaction.reversedFrom

  useEffect(() => {
    if (open && transaction) {
      form.resetFields()
      form.setFieldsValue({
        newAmount: originalAmount,
        effectiveDate: dayjs(),
        reason: ''
      })
    }
  }, [open, transaction, originalAmount, form])

  const handleSubmit = async () => {
    if (!transaction) return
    const values = await form.validateFields()
    const payload = {
      originalTransactionId: transaction.transactionId,
      originalAmount,
      newAmount: Number(values.newAmount),
      difference: Number(values.newAmount) - originalAmount,
      effectiveDate: values.effectiveDate?.format('YYYY-MM-DD') || new Date().toISOString().split('T')[0],
      reason: values.reason || ''
    }
    try {
      setSubmitting(true)
      if (onSuccess) onSuccess(payload)
      form.resetFields()
      if (onClose) onClose()
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    if (onClose) onClose()
  }

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      title="Edit Amount (Correction / Adjustment)"
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={submitting}
          disabled={disabled || difference === 0}
          onClick={() => form.submit()}
        >
          Create Adjustment Entry
        </Button>
      ]}
      width={520}
      destroyOnHidden
    >
      {!transaction ? (
        <Text type="secondary">Select a transaction to correct amount.</Text>
      ) : (
        <div>
          {disabled && (
            <Alert
              type="warning"
              showIcon
              message={
                transaction.periodStatus === 'Closed'
                  ? 'Cannot edit: period is closed.'
                  :                 transaction.reversedFrom
                    ? 'Cannot edit: reversal entries cannot be corrected.'
                    : 'Only posted transactions in open periods can be corrected.'
              }
              style={{ marginBottom: 16 }}
            />
          )}

          <Descriptions
            title="Original Transaction"
            size="small"
            column={1}
            bordered
            style={{ marginBottom: 16 }}
          >
            <Descriptions.Item label="Transaction">
              {transaction.transactionId}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {transaction.description}
            </Descriptions.Item>
            <Descriptions.Item label={transaction.adjustmentTo ? 'مبلغ فعلی' : 'Original Amount'}>
              ${originalAmount.toFixed(2)}
            </Descriptions.Item>
          </Descriptions>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            disabled={disabled}
          >
            <Row gutter={16}>
              <Col span={12}>
            <Form.Item
              name="newAmount"
              label="New Amount"
              rules={[
                { required: true, message: 'Enter the correct amount' },
                {
                  validator: (_, v) => {
                    const n = Number(v)
                    if (Number.isNaN(n) || n < 0)
                      return Promise.reject(new Error('Amount must be ≥ 0'))
                    return Promise.resolve()
                  }
                }
              ]}
              >

              <InputNumber
             style={{ width: '100%' }}
             min={0}
             placeholder="Correct amount"
             precision={2}
             />
            </Form.Item>
             </Col>
             <Col span={12}>
              <Form.Item
                name="effectiveDate"
                label="Adjustment Date"
                rules={[{ required: true, message: 'Select date' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
             </Row>
            {difference !== null && difference !== 0 && (
              <div
                style={{
                  padding: 12,
                  background: '#f6ffed',
                  border: '1px solid #b7eb8f',
                  borderRadius: 8,
                  marginBottom: 16
                }}
              >
                <Text strong>Difference (auto): </Text>
                <Text type={difference > 0 ? 'success' : 'danger'}>
                  {difference > 0 ? '+' : ''}${difference.toFixed(2)}
                </Text>
                <br />
                <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                  {difference < 0
                    ? `$${Math.abs(difference).toFixed(2)} will be subtracted . New amount: $${Number(newAmount ?? 0).toFixed(2)}`
                    : `$${Math.abs(difference).toFixed(2)} will be added. New amount: $${Number(newAmount ?? 0).toFixed(2)}`}
                </Text>
                <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                  An adjustment entry of ${Math.abs(newAmount).toFixed(2)} will
                  be created.
                </Text>
              </div>
            )}

           

            <Form.Item
              name="reason"
              label="Reason for Correction"
              rules={[{ required: true, message: 'Reason required for audit' }]}
            >
              <TextArea
                rows={1}
                placeholder="Why is this amount being corrected?"
              />
            </Form.Item>
          </Form>
        </div>
      )}
    </Modal>
  )
}

export default EditAmountModal
