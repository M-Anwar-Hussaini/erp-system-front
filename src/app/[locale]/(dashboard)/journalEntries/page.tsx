// @ts-nocheck
'use client'
// @ts-nocheck

import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Table,
  Tabs,
  Card,
  DatePicker,
  Select,
  Input,
  Row,
  Col,
  InputNumber,
  Popover,
  Button,
  Space,
  Tag,
  Tour,
  Descriptions,
  Typography
} from 'antd'
import {
  InfoCircleOutlined,
  EditOutlined,
  ReloadOutlined
} from '@ant-design/icons'

import EditAmountModal from './components/EditAmountModal'

const { RangePicker } = DatePicker
const { Option } = Select
const { Title, Text } = Typography

// --------------------------------------------------
// Mock API placeholder (ready for backend integration)
// added fields: status, period, periodStatus, reversedFrom, reversalDate
// (no draft status used)
// --------------------------------------------------
const fetchTransactions = async () => {
  return [
    {
      key: 1,
      date: '2026-03-01',
      createdBy: 'Admin',
      group: 'Sales',
      amount: 1200,
      payer: 'Customer A',
      payee: 'Company',
      transactionId: 'TXN-1001',
      description: 'Sale of finished goods',
      status: 'Posted',
      originalAmount: 1200,
      reversedAmount: 0,
      remainingAmount: 1200,
      period: '2026-03',
      periodStatus: 'Open',
      reference: 'INV-001',
      notes: 'Paid in cash',
      accounts: 'Cash / Sales',
      createdDate: '2026-03-01',
      lines: [
        {
          accountCode: '1001',
          accountName: 'Cash',
          debit: 1200,
          credit: 0,
          description: 'Cash received'
        },
        {
          accountCode: '4001',
          accountName: 'Sales Revenue',
          debit: 0,
          credit: 1200,
          description: 'Sales income'
        }
      ]
    },
    {
      key: 2,
      date: '2026-03-02',
      createdBy: 'Finance',
      group: 'Expenses',
      amount: 300,
      payer: 'Company',
      payee: 'Electricity Provider',
      transactionId: 'TXN-1002',
      description: 'Electricity bill',
      status: 'Pending',
      originalAmount: 300,
      reversedAmount: 0,
      remainingAmount: 300,
      period: '2026-03',
      periodStatus: 'Open',
      reference: 'BILL-22',
      notes: 'Monthly electricity',
      accounts: 'Expense / Cash',
      createdDate: '2026-03-02',
      lines: [
        {
          accountCode: '6001',
          accountName: 'Electricity Expense',
          debit: 300,
          credit: 0,
          description: 'Monthly bill'
        },
        {
          accountCode: '1001',
          accountName: 'Cash',
          debit: 0,
          credit: 300,
          description: 'Cash paid'
        }
      ]
    },
    {
      key: 3,
      date: '2026-03-03',
      createdBy: 'Admin',
      group: 'Purchases',
      amount: 800,
      payer: 'Company',
      payee: 'Supplier Ltd',
      transactionId: 'TXN-1003',
      description: 'Raw material purchase',
      status: 'Pending',
      originalAmount: 800,
      reversedAmount: 0,
      remainingAmount: 800,
      period: '2026-02',
      periodStatus: 'Closed',
      reference: 'PO-991',
      notes: 'Steel materials',
      accounts: 'Inventory / Cash',
      createdDate: '2026-03-03',
      lines: [
        {
          accountCode: '1200',
          accountName: 'Inventory',
          debit: 800,
          credit: 0,
          description: 'Raw materials'
        },
        {
          accountCode: '1001',
          accountName: 'Cash',
          debit: 0,
          credit: 800,
          description: 'Cash paid'
        }
      ]
    },
    {
      key: 4,
      date: '2026-03-04',
      createdBy: 'HR',
      group: 'Salary',
      amount: 1500,
      payer: 'Company',
      payee: 'Staff Payroll',
      transactionId: 'TXN-1004',
      description: 'Monthly salary',
      status: 'adjusted',
      period: '2026-03',
      periodStatus: 'Open',
      reference: 'PAY-01',
      notes: 'March salaries',
      accounts: 'Salary Expense / Bank',
      createdDate: '2026-03-04',
      reversedFrom: 'TXN-1004',
      reversalDate: '2026-03-05',
      originalAmount: 1500,
      reversedAmount: 1500,
      remainingAmount: 0,
      lines: [
        {
          accountCode: '6100',
          accountName: 'Salary Expense',
          debit: 1500,
          credit: 0,
          description: 'Monthly salaries'
        },
        {
          accountCode: '2000',
          accountName: 'Bank',
          debit: 0,
          credit: 1500,
          description: 'Bank payment'
        }
      ]
    }
  ]
}

export default function TransactionsPage() {
  // ---------------------------------------------
  // State
  // ---------------------------------------------
  const [transactions, setTransactions] = useState([])
  const [activeTab, setActiveTab] = useState('All')

  // state for Edit Amount (correction) modal
  const [selectedForEdit, setSelectedForEdit] = useState(null)
  const [editAmountModalOpen, setEditAmountModalOpen] = useState(false)

  const [filters, setFilters] = useState({
    dateRange: null,
    group: null,
    createdBy: null,
    minAmount: null,
    maxAmount: null,
    search: ''
  })

  const [tourOpen, setTourOpen] = useState(false)

  // --------------------------------------------------
  // Edit Amount → create adjustment entry (no deletion)
  // --------------------------------------------------
  const createAdjustmentTransaction = (record, payload) => {
    setTransactions((prev) => {
      const idx = prev.findIndex((t) => t.key === record.key)
      if (idx === -1) return prev

      const original = prev[idx]
      const originalAmount = Number(record.originalAmount ?? record.amount ?? 0)
      const newAmount = Number(payload.newAmount ?? 0)
      const difference = newAmount - originalAmount
      if (Math.abs(difference) < 0.01) return prev

      const factor = originalAmount !== 0 ? Math.abs(difference) / originalAmount : 0
      const sign = difference >= 0 ? 1 : -1

      const adjustmentLines = (original.lines || []).map((l) => {
        if (sign > 0) {
          return {
            accountCode: l.accountCode,
            accountName: l.accountName,
            debit: (l.debit || 0) * factor,
            credit: (l.credit || 0) * factor,
            description: `Correction: ${l.description || ''}`
          }
        }
        return {
          accountCode: l.accountCode,
          accountName: l.accountName,
          debit: (l.credit || 0) * factor,
          credit: (l.debit || 0) * factor,
          description: `Correction: ${l.description || ''}`
        }
      })

      const adjustmentEntry = {
        ...original,
        key: original.key + 0.01,
        transactionId: `${record.transactionId}-ADJ`,
        date: payload.effectiveDate || new Date().toISOString().split('T')[0],
        amount: newAmount,
        originalAmount: Math.abs(difference),
        reversedAmount: 0,
        remainingAmount: 0,
        status: 'pending',
        adjustmentTo: record.transactionId,
        adjustmentDate: payload.effectiveDate,
        adjustmentReason: payload.reason || '980',
        lines: adjustmentLines
      }

      const updated = [...prev]

      // تغییر وضعیت رکورد اصلی
      updated[idx] = {
        ...original,
        status: 'adjusted'
      }
      
      // اضافه کردن سند اصلاح
      updated.splice(idx + 1, 0, adjustmentEntry)
      
      return updated
    })
  }

  // ---------------------------------------------
  // Refs for Tour
  // ---------------------------------------------
  const tabsRef = useRef(null)
  const filtersRef = useRef(null)
  const tableRef = useRef(null)

  // ---------------------------------------------
  // Load data
  // ---------------------------------------------
  useEffect(() => {
    const load = async () => {
      const data = await fetchTransactions()
      setTransactions(data)
    }
    load()
  }, [])

  // ---------------------------------------------
  // Enrich transactions with journal-style fields
  // ---------------------------------------------
  const enrichedTransactions = useMemo(() => {
    const adjustmentCountByOriginal = transactions.reduce((acc, t) => {
      if (t.adjustmentTo) acc[t.adjustmentTo] = (acc[t.adjustmentTo] || 0) + 1
      return acc
    }, {})

    return transactions.map((t) => {
      const hasAdjustments = adjustmentCountByOriginal[t.transactionId] || 0
      return {
        ...t,
        hasAdjustments
      }
    })
  }, [transactions])

  // ---------------------------------------------
  // Filtering logic (API ready)
  // ---------------------------------------------
  const filteredData = useMemo(() => {
    let data = [...enrichedTransactions]

    if (activeTab !== 'All') {
      data = data.filter((t) => t.group === activeTab)
    }

   

    if (filters.createdBy) {
      data = data.filter((t) => t.createdBy === filters.createdBy)
    }

    if (filters.minAmount !== null) {
      data = data.filter((t) => t.amount >= filters.minAmount)
    }

    if (filters.maxAmount !== null) {
      data = data.filter((t) => t.amount <= filters.maxAmount)
    }

    if (filters.dateRange && filters.dateRange.length === 2) {
      const [start, end] = filters.dateRange
      data = data.filter(
        (t) => t.date >= start.format('YYYY-MM-DD') && t.date <= end.format('YYYY-MM-DD')
      )
    }

    if (filters.search) {
      const s = filters.search.toLowerCase()
      data = data.filter(
        (t) =>
          t.transactionId.toLowerCase().includes(s) ||
          t.payer.toLowerCase().includes(s) ||
          t.payee.toLowerCase().includes(s) ||
          t.description.toLowerCase().includes(s)
      )
    }

    return data
  }, [enrichedTransactions, filters, activeTab])

  // Summary stats (4 cards)
  const stats = useMemo(() => {
    const total = filteredData.length
    const totalAmount = filteredData.reduce((s, t) => s + (t.amount ?? 0), 0)
    const posted = filteredData.filter((t) => t.status === 'Posted').length
    const pending = filteredData.filter((t) => t.status === 'Pending').length
    return { total, totalAmount, posted, pending }
  }, [filteredData])

  // ---------------------------------------------
  // Table Columns
  // ---------------------------------------------
  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      align: 'center',
      key: 'date',
      width: 110
    },
    {
      title: (
        <Space>
          Journal No.
          <Popover content="Unique journal or document number (ID).">
            <InfoCircleOutlined />
          </Popover>
        </Space>
      ),
      dataIndex: 'transactionId',
      align: 'center',
      key: 'transactionId',
      width: 140,
      render: (val, record) => {
        if (record.adjustmentTo) {
          return (
            <Space direction="vertical" size={0} style={{ width: '100%' }}>
              <span>{val}</span>
              <Tag color="cyan" style={{ margin: 0, fontSize: 11 }}>
                اصلاح نسبت به {record.adjustmentTo}
              </Tag>
            </Space>
          )
        }
       
        return val
      }
    },
    {
      title: (
        <Space>
          Description
          <Popover content="Header description of the journal entry.">
            <InfoCircleOutlined />
          </Popover>
        </Space>
      ),
      dataIndex: 'description',
      align:"center",
      key: 'description',
      ellipsis: true
    },
    {
      title: (
        <Space>
          Payer
          <Popover content="Who paid / من پرداخت کرده">
            <InfoCircleOutlined />
          </Popover>
        </Space>
      ),
      dataIndex: 'payer',
      align: 'center',
      key: 'payer',
      ellipsis: true
    },
    {
      title: (
        <Space>
          Payee
          <Popover content="Who received / گیرنده">
            <InfoCircleOutlined />
          </Popover>
        </Space>
      ),
      dataIndex: 'payee',
      align: 'center',
      key: 'payee',
      ellipsis: true
    },
    {
      title: (
        <Space>
          Amount
          <Popover content="Transaction amount.">
            <InfoCircleOutlined />
          </Popover>
        </Space>
      ),
      dataIndex: 'amount',
      align: 'right',
      key: 'amount',
      width: 110,
      render: (val) => `$${Number(val ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    {
      title: (
        <Space>
          Group
          <Popover content="High-level journal group such as Sales, Expenses or Salary.">
            <InfoCircleOutlined />
          </Popover>
        </Space>
      ),
      dataIndex: 'group',
      align:"center",
      key: 'group'
    },
    {
      title: (
        <Space>
          Status
          <Popover content="Current workflow status of the journal (Draft, Pending, Posted, Reversed).">
            <InfoCircleOutlined />
          </Popover>
        </Space>
      ),
      dataIndex: 'status',
      align:"center",
      key: 'status',
      render: (_, record) => {
        
        const effectiveStatus =
          record.periodStatus === 'Closed'
            ? 'Period Closed' : record.hasAdjustments > 0 ? 'adjusted' : record.status

        let color = 'default'
        switch (effectiveStatus) {
          case 'adjusted':
            color = 'red'
            break
          case 'Pending':
            color = 'blue'
            break
          case 'Posted':
            color = 'green'
            break
          case 'Period Closed':
            color = 'purple'
            break
          default:
            color = 'default'
        }
        return <Tag color={color}>{effectiveStatus}</Tag>
      }
    },
    {
      title: 'Period',
      dataIndex: 'period',
      align: 'center',
      key: 'period'
    },
    {
      title: 'Actions',
      align:"center",
      key: 'actions',
      render: (_, record) => {
        const canEditAmount =
          (record.status === 'Posted' || record.hasAdjustments > 0) &&
          record.periodStatus !== 'Closed' && record.hasAdjustments === 0
        return (
          <Space>
         
              <Popover content="اصلاح مبلغ – وارد کردن مبلغ صحیح، سند اصلاح ثبت می‌شود (تنها برای تراکنش‌های ثبت شده قابل اصلاح است)">
                <Button
                disabled={!canEditAmount}
                  type="text"
                icon={<EditOutlined />}
                size="small"
                onClick={() => {
                  setSelectedForEdit(record)
                  setEditAmountModalOpen(true)
                }}
              />
            </Popover>
          </Space>
        );
      },
    },
  ];
  // ---------------------------------------------
  // Expandable row content
  // ---------------------------------------------
  const expandedRowRender = (record) => {
    const originalAmount = Number(
      record.originalAmount != null ? record.originalAmount : record.amount || 0
    )
    const lines = record.lines || []
    const lineColumns = [
      { title: 'Account Code', dataIndex: 'accountCode', key: 'accountCode', width: 120 },
      { title: 'Account Name', dataIndex: 'accountName', key: 'accountName' },
      {
        title: 'Debit',
        dataIndex: 'debit',
        key: 'debit',
        align: 'right',
        render: (v) => v ? `$${Number(v).toFixed(2)}` : '-'
      },
      {
        title: 'Credit',
        dataIndex: 'credit',
        key: 'credit',
        align: 'right',
        render: (v) => v ? `$${Number(v).toFixed(2)}` : '-'
      },
      { title: 'Description', dataIndex: 'description', key: 'description', ellipsis: true }
    ]

    return (
      <Card size="small" style={{ margin: '0 24px 12px', borderRadius: 8 }}>
        <Row gutter={24}>
          <Col xs={24} md={12}>
            <Descriptions title="Summary" size="small" column={1} bordered>
              <Descriptions.Item label="Transaction">{record.transactionId}</Descriptions.Item>
              <Descriptions.Item label="Description">{record.description}</Descriptions.Item>
              <Descriptions.Item label="Accounts">{record.accounts}</Descriptions.Item>
              <Descriptions.Item label="Payer">{record.payer}</Descriptions.Item>
              <Descriptions.Item label="Payee">{record.payee}</Descriptions.Item>
              <Descriptions.Item label="Reference">{record.reference}</Descriptions.Item>
              <Descriptions.Item label="Notes">{record.notes}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={record.status === 'Posted' ? 'green' : record.status === 'Pending' ? 'blue' : 'default'}>
                  {record.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Period">{record.period} ({record.periodStatus})</Descriptions.Item>
              <Descriptions.Item label="Created Date">{record.createdDate}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col xs={24} md={12} >
            <Descriptions title="Amounts" size="small" column={1} bordered>
              {record.adjustmentTo ? (
                <>
                  <Descriptions.Item label="اصلاح نسبت به">
                    <Tag color="cyan">{record.adjustmentTo}</Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Adjustment Amount">${originalAmount.toFixed(2)}</Descriptions.Item>
                  <Descriptions.Item label="Adjustment Date">{record.adjustmentDate || '-'}</Descriptions.Item>
                  {record.adjustmentReason && (
                    <Descriptions.Item label="Reason">{record.adjustmentReason}</Descriptions.Item>
                  )}
                </>
              ) : (
                <>
                  <Descriptions.Item label="Amount">${originalAmount.toFixed(2)}</Descriptions.Item>
                </>
              )}
            </Descriptions>
        
        {lines.length > 0 && (
          <>
            <div style={{ marginBottom: 8, fontWeight: 600 ,marginTop:16}}>Journal Lines</div>
            <Table
              size="small"
              columns={lineColumns}
              dataSource={lines.map((l, i) => ({ ...l, key: i }))}
              pagination={false}
              bordered
         
              />
              </>
        )}
          </Col>
        </Row>
      </Card>
    )
  }

  // ---------------------------------------------
  // Tabs
  // ---------------------------------------------
  const tabItems = [
    'All',
    'Sales',
    'Production Costs',
    'Purchases',
    'Expenses',
    'Salary',
    'Loan Payments',
    'Receipts',
    'Bank Transfers',
  ].map((g) => ({
    key: g,
    label: g
  }))

  // ---------------------------------------------
  // Tour Steps
  // ---------------------------------------------
  const tourSteps = [
    {
      title: 'Transactions Page',
      description:
        'This page shows all financial transactions of the business.',
      target: () => document.body
    },
    {
      title: 'Transaction Groups',
      description:
        'Use these tabs to view transactions by category such as Sales or Expenses.',
      target: () => tabsRef.current
    },
    {
      title: 'Filters',
      description:
        'Use filters to find specific transactions quickly.',
      target: () => filtersRef.current
    },
    {
      title: 'Transaction Table',
      description:
        'This table lists all financial transactions.',
      target: () => tableRef.current
    },
    {
      title: 'Row Actions',
      description:
        'Click Details to see full info. Use Edit Amount to correct transaction amounts; an adjustment entry will be created automatically.',
      target: () => tableRef.current
    }
  ]

  // called when the modal reports success
  const handleEditAmountSuccess = (payload) => {
    if (selectedForEdit) {
      createAdjustmentTransaction(selectedForEdit, payload)
      setEditAmountModalOpen(false)
      setSelectedForEdit(null)
    }
  }

  return (
    <div
      style={{
        maxWidth: 1600,
        margin: '0 auto',
        padding: '24px 16px',
        minHeight: '100%'
      }}
    >
   



      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderRadius: 8 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>کل تراکنش‌ها</Text>
            <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>{stats.total}</div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderRadius: 8 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>مجموع مبلغ</Text>
            <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>
              ${stats.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderRadius: 8 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>ثبت شده</Text>
            <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: '#52c41a' }}>{stats.posted}</div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" style={{ borderRadius: 8 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>در انتظار</Text>
            <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: '#1890ff' }}>{stats.pending}</div>
          </Card>
        </Col>
      </Row>

      <Card
        ref={filtersRef}
        size="small"
        style={{ marginBottom: 24, borderRadius: 8, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
        styles={{ body: { padding: '16px 20px' } }}
      >
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6} lg={4}>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Date</Text>
            <RangePicker style={{ width: '100%' }} placeholder={['Start', 'End']} size="middle"
              onChange={(vals) => setFilters((f) => ({ ...f, dateRange: vals }))} />
          </Col>
         
          <Col xs={12} sm={8} md={4} lg={3}>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Created By</Text>
            <Select placeholder="همه" allowClear style={{ width: '100%' }} size="middle"
              onChange={(v) => setFilters((f) => ({ ...f, createdBy: v }))}>
              <Option value="Admin">Admin</Option>
              <Option value="Finance">Finance</Option>
              <Option value="HR">HR</Option>
            </Select>
          </Col>
          <Col xs={8} sm={6} md={4} lg={3}>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Min</Text>
            <InputNumber placeholder="Min" style={{ width: '100%' }} size="middle" min={0}
              onChange={(v) => setFilters((f) => ({ ...f, minAmount: v }))} />
          </Col>
          <Col xs={8} sm={6} md={4} lg={3}>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Max</Text>
            <InputNumber placeholder="Max" style={{ width: '100%' }} size="middle" min={0}
              onChange={(v) => setFilters((f) => ({ ...f, maxAmount: v }))} />
          </Col>
          <Col xs={16} sm={12} md={8} lg={5}>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>جستجو</Text>
            <Input placeholder="شناسه، پرداخت‌کننده، گیرنده..." allowClear size="middle"
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))} />
          </Col>
          <Col xs={8} sm={6} md={4} lg={2}>
            <Button size="middle" icon={<ReloadOutlined />} style={{ marginTop: 20 }}
              onClick={() => setFilters({ dateRange: null, group: null, createdBy: null, minAmount: null, maxAmount: null, search: '' })}>
              Reset
            </Button>
          </Col>
          <Col xs={8} sm={6} md={4} lg={2}>
            <Button size="middle" style={{ marginTop: 20 }}
              onClick={() => setTourOpen(true)}>
              <InfoCircleOutlined/> Help
            </Button>
          </Col>
        </Row>
      </Card>

      <Card
        ref={tabsRef}
        size="small"
        style={{ borderRadius: 8, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)', overflow: 'hidden' }}
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ padding: '16px 20px 0' }}>
          <Tabs items={tabItems} onChange={setActiveTab} size="middle" />
        </div>
        <div ref={tableRef} style={{ padding: '0 20px 20px', overflowX: 'auto' }}>
          <Table
            columns={columns}
            size="small"
            dataSource={filteredData}
            rowKey="key"
            expandable={{ expandedRowRender }}
            pagination={false}
            bordered
            
            // scroll={{ x: 'max-content' }}
            onRow={(record) => {
              const border = record.status === 'adjusted' ? '3px solid #52c41a' : undefined
              return { style: { backgroundColor: border ? '#ff4d4f50' : undefined} }
            }}
          />
        </div>
      </Card>

      <EditAmountModal
        open={editAmountModalOpen}
        transaction={selectedForEdit}
        onClose={() => {
          setEditAmountModalOpen(false)
          setSelectedForEdit(null)
        }}
        onSuccess={handleEditAmountSuccess}
      />

      {/* ------------------------------------------------ */}
      {/* User Tour */}
      {/* ------------------------------------------------ */}
      <Tour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        steps={tourSteps}
      />
    </div>
  )
}