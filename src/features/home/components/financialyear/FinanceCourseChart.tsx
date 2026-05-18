// @ts-nocheck
"use client"
// @ts-nocheck

import { useState } from "react"
import dynamic from "next/dynamic"
import { Card, Row, Col, Select } from "antd"

const Chart = dynamic(() => import("react-apexcharts"), { ssr:false })

export default function FinancialAnalyticsDashboard(){

const [range,setRange] = useState("6")

const datasets = {

"6":{
categories:["Jan","Feb","Mar","Apr","May","Jun"],

cashIn:[1200,1800,1500,2000,2100,2300],
cashOut:[700,900,800,1200,1100,1000],

inventoryValue:[8000,8500,9000,9500,9700,10200],
inventoryQty:[200,210,230,240,250,260],
stockIn:[60,80,75,90,100,110],
stockOut:[40,50,55,60,70,80],

revenue:[1200,1800,1500,2000,2100,2300],
expense:[700,900,800,1200,1100,1000],

profit:[500,900,700,800,1000,1300]

}

}

const active = datasets[range]

const bluePalette=[
"#1677ff",
"#4096ff",
"#69b1ff",
"#91caff"
]

const areaOptions={
chart:{type:"area",toolbar:{show:false}},
colors:bluePalette,
stroke:{curve:"smooth"},
dataLabels:{enabled:false},
xaxis:{categories:active.categories},
fill:{type:"gradient",gradient:{opacityFrom:0.5,opacityTo:0.15}}
}

const cashSeries=[
{ name:"Cash In", data:active.cashIn },
{ name:"Cash Out", data:active.cashOut }
]

const inventorySeries=[
{ name:"Inventory Value", data:active.inventoryValue },
{ name:"Items Qty", data:active.inventoryQty },
{ name:"Stock In", data:active.stockIn },
{ name:"Stock Out", data:active.stockOut }
]

const barOptions={
chart:{type:"bar",toolbar:{show:false}},
colors:[bluePalette[0],bluePalette[2]],
xaxis:{categories:active.categories}
}

const barSeries=[
{ name:"Revenue", data:active.revenue },
{ name:"Expense", data:active.expense }
]

const lineOptions={
chart:{type:"line",toolbar:{show:false}},
colors:[bluePalette[1]],
stroke:{curve:"smooth"},
xaxis:{categories:active.categories}
}

const lineSeries=[
{ name:"Profit", data:active.profit }
]

const pieOptions={
labels:["Open","Closed","Pending"],
colors:[bluePalette[0],bluePalette[2],bluePalette[3]],
legend:{position:"bottom"}
}

const pieSeries=[12,8,5]

const warehouseOptions={
labels:["Warehouse A","Warehouse B","Warehouse C"],
colors:[bluePalette[0],bluePalette[1],bluePalette[2]],
legend:{position:"bottom"}
}

const warehouseSeries=[4500,3200,2100]

return(

<Card
title="Financial Analytics Dashboard"
style={{marginTop:24}}
extra={
<Select
defaultValue="6"
style={{width:140}}
onChange={setRange}
options={[
{label:"1 Month",value:"1"},
{label:"6 Months",value:"6"},
{label:"12 Months",value:"12"}
]}
/>
}
>

<Row gutter={[20,20]}>

<Col span={12}>
<Card size="small" title="Cashflow Analysis">
<Chart options={areaOptions} series={cashSeries} type="area" height={300}/>
</Card>
</Col>

<Col span={12}>
<Card size="small" title="Inventory Analytics">
<Chart options={areaOptions} series={inventorySeries} type="area" height={300}/>
</Card>
</Col>

<Col span={12}>
<Card size="small" title="Revenue vs Expense">
<Chart options={barOptions} series={barSeries} type="bar" height={300}/>
</Card>
</Col>

<Col span={12}>
<Card size="small" title="Profit Trend">
<Chart options={lineOptions} series={lineSeries} type="line" height={300}/>
</Card>
</Col>

<Col span={12}>
<Card size="small" title="Financial Period Status">
<Chart options={pieOptions} series={pieSeries} type="pie" height={300}/>
</Card>
</Col>

<Col span={12}>
<Card size="small" title="Warehouse Distribution">
<Chart options={warehouseOptions} series={warehouseSeries} type="donut" height={300}/>
</Card>
</Col>

</Row>

</Card>

)

}