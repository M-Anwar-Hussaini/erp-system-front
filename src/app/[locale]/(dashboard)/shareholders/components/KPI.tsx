// @ts-nocheck


import React from 'react';
import { Row, Col, Card, Tooltip } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

// توضیحات هر KPI به زبان ساده
const kpiDescriptions = {
	totalShareCapital: "مجموع سرمایه‌ای که توسط همه شرکا تزریق شده. مبنا برای تحلیل ساختار سرمایه.",
	allocatedProfit: "میزان سود توزیع‌شده به هر شریک در دوره مالی. مرتبط با قوانین تقسیم سود.",
	drawings: "مقدار پول یا دارایی که شریک برداشت کرده. شاخص مهم برای کنترل نقدینگی.",
	partnerCurrentBalance: "شامل سود تخصیص‌یافته، برداشت‌ها و تعدیلات. نشان‌دهنده بدهکار/بستانکار بودن شریک.",
	capitalMovement: "افزایش یا کاهش سرمایه در یک بازه. شامل سرمایه‌گذاری جدید یا خروج سرمایه."
};

// UI فقط نمایش می‌دهد، داده‌ها از props می‌آید
const KPI = ({
	totalShareCapital = 0,
	allocatedProfit = 0,
	drawings = 0,
	partnerCurrentBalance = 0,
	capitalMovement = 0,
	loading = false,
	error = null
}) => {
	if (loading) {
		return <div className="w-full text-center py-8">در حال بارگذاری...</div>;
	}
	if (error) {
		return <div className="w-full text-center text-red-500 py-8">خطا در دریافت اطلاعات</div>;
	}

	// لیست KPIها
	const kpis = [
		{
			label: "کل سرمایه ثبت‌شده",
			value: totalShareCapital,
			desc: kpiDescriptions.totalShareCapital
		},
		{
			label: "سود تخصیص‌یافته به شرکا",
			value: allocatedProfit,
			desc: kpiDescriptions.allocatedProfit
		},
		{
			label: "برداشت شرکا",
			value: drawings,
			desc: kpiDescriptions.drawings
		},
		{
			label: "مانده حساب جاری شرکا",
			value: partnerCurrentBalance,
			desc: kpiDescriptions.partnerCurrentBalance
		}
	];

	return (
		<Row gutter={[16, 16]} className="w-full">
			{kpis.map((kpi, idx) => (
				<Col xs={24} sm={12} md={8} lg={6} key={idx}>
					<Card
                    hoverable
						className="text-center "
						bodyStyle={{ padding: 20 }}
					>
						<div className="flex items-center justify-center gap-2 mb-2">
							<span text-lg >{kpi.label}</span>
							<Tooltip title={kpi.desc}>
								<InfoCircleOutlined className="text-blue-500 cursor-pointer" />
							</Tooltip>
						</div>
						<div className="text-2xl font-bold text-gray-500">{kpi.value.toLocaleString()}</div>
					</Card>
				</Col>
			))}
		</Row>
	);
};

export default KPI;