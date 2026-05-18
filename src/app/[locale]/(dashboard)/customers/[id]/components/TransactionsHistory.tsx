// @ts-nocheck
'use client'
// @ts-nocheck

import React, { useState, useEffect, useCallback } from 'react'
import { Table, Tag, Input, Select, DatePicker, Row, Col, Button } from 'antd'
import { CheckCircleOutlined, FileExcelOutlined, FilePdfOutlined } from '@ant-design/icons'

const { Option } = Select
const { RangePicker } = DatePicker

// ---------------- MOCK API ----------------
const fetchTransactions = async ({ page, pageSize, filters }) => {
  const allData = [
    { key: 1, transactionId: "TXN-1001", date: "2026-01-01", payer: "Customer A", payee: "Company", description: "Service Payment", group: "Sales", period: "2026-01", status: "posted", amount: 500, amountPaid: 500, remainingAmount: 0 },
    { key: 2, transactionId: "TXN-1002", date: "2026-01-05", payer: "Company", payee: "Supplier", description: "Material Purchase", group: "Purchases", period: "2026-01", status: "pending", amount: 1000, amountPaid: 400, remainingAmount: 600 }
  ]

  let filtered = [...allData]
  if (filters.search) {
    const s = filters.search.toLowerCase()
    filtered = filtered.filter(t =>
      t.transactionId.toLowerCase().includes(s) ||
      t.payer.toLowerCase().includes(s) ||
      t.payee.toLowerCase().includes(s) ||
      t.description.toLowerCase().includes(s)
    )
  }
  if (filters.status) filtered = filtered.filter(t => t.status === filters.status)
  if (filters.group) filtered = filtered.filter(t => t.group === filters.group)
  if (filters.dateFrom) filtered = filtered.filter(t => t.date >= filters.dateFrom)
  if (filters.dateTo) filtered = filtered.filter(t => t.date <= filters.dateTo)
  if (filters.minAmount != null) filtered = filtered.filter(t => t.amount >= filters.minAmount)
  if (filters.maxAmount != null) filtered = filtered.filter(t => t.amount <= filters.maxAmount)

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

// ---------------- EXPORT ----------------
const exportExcel = (data) => {
  const header = ['Transaction ID','Date','Payer','Payee','Description','Group','Period','Status','Amount','Paid','Remaining']
  const rows = data.map(d => [d.transactionId,d.date,d.payer,d.payee,d.description,d.group,d.period,d.status,d.amount,d.amountPaid,d.remainingAmount])
  const csvContent = [header, ...rows].map(e => e.join(",")).join("\n")
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.setAttribute("download", "transactions.csv")
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const exportPDF = (data) => {
  const statusColor = { pending: '#1890ff', posted: '#52c41a', adjusted: '#f5222d', period_closed: '#722ed1' }
  const totalAmount = data.reduce((sum,d)=>sum+d.amount,0)
  const totalPaid = data.reduce((sum,d)=>sum+d.amountPaid,0)
  const totalRemaining = data.reduce((sum,d)=>sum+d.remainingAmount,0)

  const htmlContent = `
    <html>
      <head>
        <title>Transactions PDF</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
          .header { display:flex; justify-content: space-between; align-items:center; margin-bottom:20px; }
          .logo { font-weight:bold; font-size:20px; }
          h2 { text-align:center; margin-bottom:20px; }
          table { width:100%; border-collapse: collapse; }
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
        <h2>Transactions Report</h2>
        <table>
          <thead>
            <tr>
              <th>Transaction ID</th><th>Date</th><th>Payer</th><th>Payee</th>
              <th>Description</th><th>Group</th><th>Period</th><th>Status</th>
              <th>Amount</th><th>Paid</th><th>Remaining</th>
            </tr>
          </thead>
          <tbody>
            ${data.map(d => `
              <tr class="${d.remainingAmount === 0 ? 'settled' : ''}">
                <td>${d.transactionId}</td>
                <td>${d.date}</td>
                <td>${d.payer}</td>
                <td>${d.payee}</td>
                <td>${d.description}</td>
                <td>${d.group}</td>
                <td>${d.period}</td>
                <td><span class="status" style="background-color:${statusColor[d.status]}">${d.status.toUpperCase()}</span></td>
                <td>$${d.amount.toFixed(2)}</td>
                <td>$${d.amountPaid.toFixed(2)}</td>
                <td style="color:${d.remainingAmount>0?'red':'inherit'}">$${d.remainingAmount.toFixed(2)}</td>
              </tr>`).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="8">Totals</td>
              <td>$${totalAmount.toFixed(2)}</td>
              <td>$${totalPaid.toFixed(2)}</td>
              <td style="color:${totalRemaining>0?'red':'inherit'}">$${totalRemaining.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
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
export default function TransactionsHistory() {
  const [data, setData] = useState([])
  const [allData, setAllData] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [filters, setFilters] = useState({
    search: '',
    status: null,
    group: null,
    dateFrom: null,
    dateTo: null
  })

  const debouncedSearch = useDebounce(filters.search, 500)

  const loadData = useCallback(async () => {
    setLoading(true)
    const resp = await fetchTransactions({ page, pageSize, filters: { ...filters, search: debouncedSearch } })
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
    { title: 'Transaction ID', dataIndex: 'transactionId', key: 'transactionId', align: 'center' },
    { title: 'Date', dataIndex: 'date', key: 'date', align: 'center' },
    { title: 'Payer', dataIndex: 'payer', key: 'payer', align: 'center' },
    { title: 'Payee', dataIndex: 'payee', key: 'payee', align: 'center' },
    { title: 'Description', dataIndex: 'description', key: 'description', align: 'center' },
    { title: 'Group', dataIndex: 'group', key: 'group', align: 'center' },
    { title: 'Period', dataIndex: 'period', key: 'period', align: 'center' },
    { title: 'Status', dataIndex: 'status', key: 'status', align: 'center', render: status => <Tag color={statusColor[status]}>{status.toUpperCase()}</Tag> },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', align: 'center', render: val => `$${val.toFixed(2)}` },
    { title: 'Paid', dataIndex: 'amountPaid', key: 'amountPaid', align: 'center', render: val => `$${val.toFixed(2)}` },
    {  title: 'Remaining', dataIndex: 'remainingAmount', key: 'remainingAmount', align: 'center', render: val => <span style={{ color: val>0?'red':'inherit' }}>${val.toFixed(2)}</span> }
  ]

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">Transactions History</h2>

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
          <Select placeholder="Group" allowClear style={{ width: 140 }} onChange={v => handleFilterChange('group', v)}>
            <Option value="Sales">Sales</Option>
            <Option value="Purchases">Purchases</Option>
          </Select>
        </Col>
        <Col>
          <RangePicker onChange={(dates) => handleFilterChange('dateFrom', dates?.[0]?.format('YYYY-MM-DD')) & handleFilterChange('dateTo', dates?.[1]?.format('YYYY-MM-DD'))} />
        </Col>
        <Col>
          <Button icon={<FileExcelOutlined />} onClick={() => exportExcel(allData)}>Export Excel</Button>
        </Col>
        <Col>
          <Button icon={<FilePdfOutlined />} onClick={() => exportPDF(allData)}>Export PDF</Button>
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        size='small'
        bordered

        rowKey="key"
        pagination={{ current: page, pageSize, total, showSizeChanger:true, onChange: (p, ps) => { setPage(p); setPageSize(ps) } }}
        rowClassName={record => record.remainingAmount===0?'bg-green-100':''}
      
      />
    </div>
  )
}