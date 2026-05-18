// @ts-nocheck
"use client";
// @ts-nocheck
// Simple Asset Edit Form
import React, { useState, useRef, useEffect } from 'react';
import { Input, InputNumber, Select, DatePicker, Row, Col, Button, Result, Divider, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;

export default function AssetEditForm({ initialValues, onFinish, loading, formId, existingAssetCodes = [] }) {
  const [formData, setFormData] = useState({});
  const [categoryItems, setCategoryItems] = useState(['ماشین آلات', 'تجهیزات', 'ساختمان', 'زمین']);
  const [categoryName, setCategoryName] = useState('');
  const categoryInputRef = useRef(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const prevInitialValuesRef = useRef();

  useEffect(() => {
    const initialValuesStr = JSON.stringify(initialValues);
    if (initialValuesStr !== prevInitialValuesRef.current) {
      prevInitialValuesRef.current = initialValuesStr;
      setFormData(initialValues || {});
    }
  }, [initialValues]);

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const onCategoryNameChange = (event) => {
    setCategoryName(event.target.value);
  };

  const addCategoryItem = (e) => {
    e.preventDefault();
    if (categoryName.trim() && !categoryItems.includes(categoryName.trim())) {
      setCategoryItems([...categoryItems, categoryName.trim()]);
      setCategoryName('');
    }
  };

  const handleSubmit = () => {
    // Basic validation
    if (!formData.name || !formData.category || !formData.location || !formData.purchaseDate || !formData.cost || !formData.status) {
      alert('لطفاً تمام فیلدهای اجباری را پر کنید');
      return;
    }
    onFinish(formData);
    setShowSuccess(true);
  };

  if (showSuccess) {
    return (
      <Result
        status="success"
        title="دارایی با موفقیت بروزرسانی شد!"
        subTitle={`کد دارایی: ${formData.assetCode}`}
        extra={[
          <Button type="primary" key="back" onClick={() => window.history.back()}>
            بازگشت به لیست دارایی‌ها
          </Button>,
        ]}
      />
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>ویرایش دارایی</h2>
      <Divider />
      <div id={formId}>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <div>
              <label>کد دارایی</label>
              <Input
                value={formData.assetCode || ''}
                readOnly
                placeholder="به صورت خودکار تولید می‌شود"
                style={{ backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
              />
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <label>نام دارایی *</label>
              <Input
                value={formData.name || ''}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="نام دارایی"
              />
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <label>نوع *</label>
              <Select
                value={formData.category || undefined}
                onChange={(value) => handleChange('category', value)}
                placeholder="نوع دارایی را انتخاب کنید"
                style={{ width: '100%' }}
                dropdownRender={menu => (
                  <>
                    {menu}
                    <Divider style={{ margin: '8px 0' }} />
                    <Space style={{ padding: '0 8px 4px' }}>
                      <Input
                        placeholder="نوع جدید وارد کنید"
                        ref={categoryInputRef}
                        value={categoryName}
                        onChange={onCategoryNameChange}
                        onKeyDown={e => e.stopPropagation()}
                      />
                      <Button type="text" icon={<PlusOutlined />} onClick={addCategoryItem}>
                        اضافه کن
                      </Button>
                    </Space>
                  </>
                )}
              >
                {categoryItems.map(item => (
                  <Option key={item} value={item}>{item}</Option>
                ))}
              </Select>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <label>جای *</label>
              <Input
                value={formData.location || ''}
                onChange={(e) => handleChange('location', e.target.value)}
                placeholder="محل قرارگیری"
              />
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <label>تاریخ خرید *</label>
              <DatePicker
                value={formData.purchaseDate ? dayjs(formData.purchaseDate) : null}
                onChange={(date) => handleChange('purchaseDate', date?.toISOString())}
                placeholder="تاریخ خرید"
                style={{ width: '100%' }}
              />
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <label>قیمت *</label>
              <InputNumber
                value={formData.cost}
                onChange={(value) => handleChange('cost', value)}
                placeholder="قیمت به افغانی"
                style={{ width: '100%' }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              />
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <label>قیمت‌های مستقیم</label>
              <InputNumber
                value={formData.directCosts}
                onChange={(value) => handleChange('directCosts', value)}
                placeholder="قیمت‌های مستقیم"
                style={{ width: '100%' }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              />
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div>
              <label>قیمت‌های قرض</label>
              <InputNumber
                value={formData.borrowingCosts}
                onChange={(value) => handleChange('borrowingCosts', value)}
                placeholder="قیمت‌های قرض"
                style={{ width: '100%' }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              />
            </div>
          </Col>
          <Col xs={24} sm={8}>
            <div>
              <label>عمر مفید (سال)</label>
              <InputNumber
                value={formData.usefulLife}
                onChange={(value) => handleChange('usefulLife', value)}
                placeholder="عمر مفید"
                style={{ width: '100%' }}
              />
            </div>
          </Col>
          <Col xs={24} sm={8}>
            <div>
              <label>قیمت باقی‌مانده</label>
              <InputNumber
                value={formData.residualValue}
                onChange={(value) => handleChange('residualValue', value)}
                placeholder="قیمت باقی‌مانده"
                style={{ width: '100%' }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              />
            </div>
          </Col>
          <Col xs={24} sm={8}>
            <div>
              <label>وضعیت *</label>
              <Select
                value={formData.status || undefined}
                onChange={(value) => handleChange('status', value)}
                placeholder="وضعیت دارایی"
                style={{ width: '100%' }}
              >
                <Option value="Active">فعال</Option>
                <Option value="Inactive">غیرفعال</Option>
              </Select>
            </div>
          </Col>
        </Row>
        <Divider />
        <div style={{ textAlign: 'right' }}>
          <Button type="primary" onClick={handleSubmit} loading={loading} size="large">
            ذخیره
          </Button>
        </div>
      </div>
    </div>
  );
}