// @ts-nocheck
'use client'
// @ts-nocheck

import React, { useState, useEffect, useCallback } from 'react'
import { Table, Tag, Input, Select, DatePicker, Row, Col, Button } from 'antd'
import { CheckCircleOutlined, FileExcelOutlined, FilePdfOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const { Option } = Select
const { RangePicker } = DatePicker

// ---------------- MOCK API ----------------
const fetchPurchases = async ({ page, pageSize, filters }) => {
  const allData = [
    {
      key: 1,
      billNumber: "BL-1001",
      date: "2026-01-01",
      status: "posted",
      totalAmount: 1450,
      amountPaid: 1450,
      discount: 50,
      remainingAmount: 0,
      expenses: 100,
      currency: "USD",
      createdBy: "Admin",
      reference: "INV-1001",
      notes: "Paid fully",
      products: [
        { key: 1, product: "Laptop", quantity: 1, price: 1000, total: 1000, ledgerAccount: "Inventory" },
        { key: 2, product: "Mouse", quantity: 2, price: 50, total: 100, ledgerAccount: "Inventory" }
      ]
    },
    {
      key: 2,
      billNumber: "BL-1002",
      date: "2026-01-05",
      status: "pending",
      totalAmount: 550,
      amountPaid: 400,
      discount: 0,
      remainingAmount: 150,
      expenses: 50,
      currency: "USD",
      createdBy: "Finance",
      reference: "PO-22",
      notes: "Partial payment",
      products: [
        { key: 1, product: "Chair", quantity: 2, price: 150, total: 300, ledgerAccount: "Office Supplies" }
      ]
    }
  ]

  let filtered = [...allData]
  if (filters.search) {
    const s = filters.search.toLowerCase()
    filtered = filtered.filter(t =>
      t.billNumber.toLowerCase().includes(s) ||
      t.reference.toLowerCase().includes(s) ||
      t.notes.toLowerCase().includes(s)
    )
  }
  if (filters.status) filtered = filtered.filter(t => t.status === filters.status)
  if (filters.dateFrom) filtered = filtered.filter(t => t.date >= filters.dateFrom)
  if (filters.dateTo) filtered = filtered.filter(t => t.date <= filters.dateTo)

  const start = (page - 1) * pageSize
  const end = start + pageSize
  const paginated = filtered.slice(start, end)

  return { data: paginated, total: filtered.length, allFiltered: filtered }
}

// ---------------- DEBOUNCE ----------------
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

// ---------------- EXPORT FUNCTIONS ----------------
const exportExcel = (data) => {
  const header = ['Bill No','Date','Status','Total','Paid','Discount','Remaining','Expenses','Currency','Reference','Notes']
  const rows = data.map(d => [d.billNumber,d.date,d.status,d.totalAmount,d.amountPaid,d.discount,d.remainingAmount,d.expenses,d.currency,d.reference,d.notes])
  const csvContent = [header, ...rows].map(e => e.join(",")).join("\n")
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.setAttribute("download", "purchases.csv")
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const exportPDF = (data) => {
  const statusColor = { pending: '#1890ff', posted: '#52c41a', adjusted: '#f5222d', period_closed: '#722ed1' }
  const htmlContent = `
    <html>
      <head>
        <title>Purchases PDF</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
          .header { display:flex; justify-content: space-between; align-items:center; margin-bottom:20px; }
          .logo { font-weight:bold; font-size:20px; }
          h2 { text-align:center; margin-bottom:20px; }
          table { width:100%; border-collapse: collapse; margin-bottom:20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align:center; }
          th { background-color: #f0f2f5; font-weight: bold; }
          tr.settled { background-color: #d9f7be; }
          .status { color: white; padding: 2px 6px; border-radius: 4px; display:inline-block; }
          tfoot td { font-weight:bold; background-color:#fafafa; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">ACME ERP</div>
          <div>Report Date: ${new Date().toLocaleDateString()}</div>
        </div>
        <h2>Purchases Report</h2>
        ${data.map(d => `
          <h3>Bill ${d.billNumber} (${d.status.toUpperCase()})</h3>
          <table>
            <thead>
              <tr>
                <th>Product</th><th>Qty</th><th>Price</th><th>Total</th><th>Ledger Account</th>
              </tr>
            </thead>
            <tbody>
              ${d.products.map(p => `
                <tr>
                  <td>${p.product}</td>
                  <td>${p.quantity}</td>
                  <td>$${p.price.toFixed(2)}</td>
                  <td>$${p.total.toFixed(2)}</td>
                  <td>${p.ledgerAccount}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <p><strong>Total:</strong> $${d.totalAmount}, <strong>Paid:</strong> $${d.amountPaid}, <strong>Remaining:</strong> $${d.remainingAmount}, <strong>Discount:</strong> $${d.discount}, <strong>Expenses:</strong> $${d.expenses}</p>
          <p><strong>Currency:</strong> ${d.currency}, <strong>Reference:</strong> ${d.reference}, <strong>Notes:</strong> ${d.notes}</p>
        `).join('')}
      </body>
    </html>
  `
  const newWindow = window.open("", "_blank")
  newWindow.document.write(htmlContent)
  newWindow.document.close()
  newWindow.focus()
  newWindow.print()
}

// ---------------- MAIN COMPONENT ----------------
export default function PurchasesHistory() {
  const [data, setData] = useState([])
  const [allData, setAllData] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [filters, setFilters] = useState({ search: '', status: null, dateFrom: null, dateTo: null })
  const debouncedSearch = useDebounce(filters.search, 500)

  const loadData = useCallback(async () => {
    setLoading(true)
    const resp = await fetchPurchases({ page, pageSize, filters: { ...filters, search: debouncedSearch } })
    setData(resp.data)
    setAllData(resp.allFiltered)
    setTotal(resp.total)
    setLoading(false)
  }, [page, pageSize, filters, debouncedSearch])

  useEffect(() => { loadData() }, [loadData])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const statusColor = { pending: 'blue', posted: 'green', adjusted: 'red', period_closed: 'purple' }

  const columns = [
    { title: 'Bill No', dataIndex: 'billNumber', key: 'billNumber', align: 'center' },
    { title: 'Date', dataIndex: 'date', key: 'date', align: 'center' },
    { title: 'Status', dataIndex: 'status', key: 'status', align: 'center', render: s => <Tag color={statusColor[s]}>{s.toUpperCase()}</Tag> },
    { title: 'Total', dataIndex: 'totalAmount', key: 'totalAmount', align: 'center', render: val => `$${val.toFixed(2)}` },
    { title: 'Paid', dataIndex: 'amountPaid', key: 'amountPaid', align: 'center', render: val => `$${val.toFixed(2)}` },
    { title: 'Discount', dataIndex: 'discount', key: 'discount', align: 'center', render: val => `$${val.toFixed(2)}` },
    { title: 'Remaining', dataIndex: 'remainingAmount', key: 'remainingAmount', align: 'center', render: val => <span style={{ color: val>0?'red':'inherit' }}>${val.toFixed(2)}</span> },
    { title: 'Expenses', dataIndex: 'expenses', key: 'expenses', align: 'center', render: val => `$${val.toFixed(2)}` },
    { title: 'Currency', dataIndex: 'currency', key: 'currency', align: 'center' },
    { title: 'Reference', dataIndex: 'reference', key: 'reference', align: 'center' },
    { title: 'Notes', dataIndex: 'notes', key: 'notes', align: 'center' },
  ]

  const expandedRowRender = (record) => {
    const productColumns = [
      { title: 'Product', dataIndex: 'product', key: 'product' },
      { title: 'Qty', dataIndex: 'quantity', key: 'quantity' },
      { title: 'Price', dataIndex: 'price', key: 'price', render: val => `$${val.toFixed(2)}` },
      { title: 'Total', dataIndex: 'total', key: 'total', render: val => `$${val.toFixed(2)}` },
      { title: 'Ledger Account', dataIndex: 'ledgerAccount', key: 'ledgerAccount' },
    ]
    return <Table columns={productColumns} dataSource={record.products} pagination={false} size="small" rowKey="key" />
  }

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">Purchases History</h2>

      <Row gutter={16} className="mb-4">
        <Col><Input placeholder="Search..." allowClear onChange={e => handleFilterChange('search', e.target.value)} /></Col>
        <Col>
          <Select placeholder="Status" allowClear style={{ width: 140 }} onChange={v => handleFilterChange('status', v)}>
            <Option value="pending">Pending</Option>
            <Option value="posted">Posted</Option>
            <Option value="adjusted">Adjusted</Option>
            <Option value="period_closed">Period Closed</Option>
          </Select>
        </Col>
        <Col>
          <RangePicker onChange={(dates) => handleFilterChange('dateFrom', dates?.[0]?.format('YYYY-MM-DD')) & handleFilterChange('dateTo', dates?.[1]?.format('YYYY-MM-DD'))} />
        </Col>
        <Col><Button icon={<FileExcelOutlined />} onClick={() => exportExcel(allData)}>Export Excel</Button></Col>
        <Col><Button icon={<FilePdfOutlined />} onClick={() => exportPDF(allData)}>Export PDF</Button></Col>
      </Row>

      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        size="small"
        bordered
        rowKey="key"
        pagination={{ current: page, pageSize, total, showSizeChanger:true, onChange: (p, ps) => { setPage(p); setPageSize(ps) } }}
        rowClassName={record => record.remainingAmount===0?'bg-green-100':''}
        expandable={{ expandedRowRender }}
      />
    </div>
  )
}