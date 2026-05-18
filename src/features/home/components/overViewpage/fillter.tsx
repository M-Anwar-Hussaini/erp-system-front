// @ts-nocheck
'use client';
// @ts-nocheck

import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Select,
  DatePicker,
  Segmented,
  Button,
  Tag,
  Space,
  Typography,
  Divider,
  Tooltip,
  Spin,
} from 'antd';
import {
  ReloadOutlined,
  CalendarOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Text } = Typography;
const { Option } = Select;

const EnterpriseDashboardFilter = ({ onChange, loading = false }) => {
  const [mode, setMode] = useState('period');
  const [period, setPeriod] = useState('this_month');
  const [dateRange, setDateRange] = useState(null);
  const [compare, setCompare] = useState(null);

  // ========================
  // Period Calculation
  // ========================
  const getPeriodDates = (value) => {
    const now = dayjs();

    switch (value) {
      case 'this_month':
        return [now.startOf('month'), now.endOf('month')];
      case 'last_month':
        const lm = now.subtract(1, 'month');
        return [lm.startOf('month'), lm.endOf('month')];
      case 'this_quarter':
        return [now.startOf('quarter'), now.endOf('quarter')];
      case 'this_year':
        return [now.startOf('year'), now.endOf('year')];
      default:
        return null;
    }
  };

  // ========================
  // Quick Select
  // ========================
  const handleQuickSelect = (days) => {
    const end = dayjs();
    const start = dayjs().subtract(days, 'day');
    setMode('custom');
    setDateRange([start, end]);
  };

  // ========================
  // Emit Change
  // ========================
  useEffect(() => {
    let finalRange =
      mode === 'period' ? getPeriodDates(period) : dateRange;

    if (onChange && finalRange) {
      onChange({
        from: finalRange[0]?.toISOString(),
        to: finalRange[1]?.toISOString(),
        compare,
      });
    }
  }, [mode, period, dateRange, compare]);

  // ========================
  // Reset
  // ========================
  const handleReset = () => {
    setMode('period');
    setPeriod('this_month');
    setDateRange(null);
    setCompare(null);
  };

  const activeRange =
    mode === 'period'
      ? getPeriodDates(period)
      : dateRange;

  return (
    <div
      style={{
   
      }}
    >
      
     


      {/* ================= MODE ================= */}
      <Row gutter={[16, 16]} className='mb-5'>
        <Col xs={24} md={6}>
          <Segmented
            block
            value={mode}
            onChange={(val) => setMode(val)}
            options={[
              {
                label: 'Financial Period',
                value: 'period',
              },
              {
                label: 'Custom Range',
                value: 'custom',
              },
            ]}
          />
        </Col>

        {/* Period */}
        {mode === 'period' && (
          <Col xs={24} md={6}>
            <Select
              style={{ width: '100%' }}
              value={period}
              onChange={setPeriod}
            >
              <Option value="this_month">This Month</Option>
              <Option value="last_month">Last Month</Option>
              <Option value="this_quarter">This Quarter</Option>
              <Option value="this_year">This Year</Option>
            </Select>
          </Col>
        )}

        {/* Custom Date */}
        {mode === 'custom' && (
          <Col xs={24} md={8}>
            <RangePicker
              style={{ width: '100%' }}
              value={dateRange}
              onChange={setDateRange}
            />
          </Col>
        )}

        {/* Quick Select */}
        {mode === 'custom' && (
          <Col xs={24} md={6}>
            <Space wrap>
              <Tag
                color="blue"
                onClick={() => handleQuickSelect(7)}
                style={{ cursor: 'pointer' }}
              >
                7d
              </Tag>
              <Tag
                color="blue"
                onClick={() => handleQuickSelect(30)}
                style={{ cursor: 'pointer' }}
              >
                30d
              </Tag>
              <Tag
                color="blue"
                onClick={() => handleQuickSelect(90)}
                style={{ cursor: 'pointer' }}
              >
                90d
              </Tag>
            </Space>
          </Col>
        )}

       <Tooltip title="Reset Filter">
              <Button
                icon={<ReloadOutlined />}
                onClick={handleReset}
              />
            </Tooltip>
      </Row>


      {/* ================= ACTIVE SUMMARY ================= */}
      {activeRange && (
        <Row className='mb-5'>
          <Col span={24}>
            <div
              style={{
                padding: 5,
                borderRadius: 8,
              }}
            >
              <Space>
                <CalendarOutlined />
                <Text>
                  {activeRange[0]?.format('MMM DD, YYYY')} —{' '}
                  {activeRange[1]?.format('MMM DD, YYYY')}
                </Text>

                {compare && (
                  <Tag color="purple">
                    Compared: {compare}
                  </Tag>
                )}
              </Space>
            </div>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default EnterpriseDashboardFilter;