// @ts-nocheck
import { useState } from "react";

export default function useCOAService(){

const [data,setData] = useState([

/* ===================== ASSETS ===================== */

{
key:"1",
code:"1000",
name:"دارایی‌ها",
nature:"debit",
is_postable:false,
active:true,
children:[

{
key:"1-1",
code:"1100",
name:"دارایی جاری",
nature:"debit",
is_postable:false,
active:true,
children:[

{
key:"1-1-1",
code:"1110",
name:"صندوق",
nature:"debit",
is_postable:false,
active:true,
children:[
{key:"1-1-1-1",code:"1111",name:"صندوق دفتر",nature:"debit",is_postable:true,active:true},
{key:"1-1-1-2",code:"1112",name:"صندوق فروشگاه",nature:"debit",is_postable:true,active:true},
{key:"1-1-1-3",code:"1113",name:"صندوق پروژه",nature:"debit",is_postable:true,active:true}
]
},

{
key:"1-1-2",
code:"1120",
name:"بانک",
nature:"debit",
is_postable:false,
active:true,
children:[
{key:"1-1-2-1",code:"1121",name:"بانک افغانستان",nature:"debit",is_postable:true,active:true},
{key:"1-1-2-2",code:"1122",name:"بانک اسلامی",nature:"debit",is_postable:true,active:true},
{key:"1-1-2-3",code:"1123",name:"بانک بین‌المللی",nature:"debit",is_postable:true,active:true}
]
},

{
key:"1-1-3",
code:"1130",
name:"حواله و انتقال پول",
nature:"debit",
is_postable:false,
active:true,
children:[
{key:"1-1-3-1",code:"1131",name:"حواله در راه",nature:"debit",is_postable:true,active:true},
{key:"1-1-3-2",code:"1132",name:"پول در مسیر بانک",nature:"debit",is_postable:true,active:true}
]
}

]
},

{
key:"1-2",
code:"1500",
name:"دارایی ثابت",
nature:"debit",
is_postable:false,
active:true,
children:[
{key:"1-2-1",code:"1510",name:"زمین",nature:"debit",is_postable:true,active:true},
{key:"1-2-2",code:"1520",name:"ساختمان",nature:"debit",is_postable:true,active:true},
{key:"1-2-3",code:"1530",name:"موتر",nature:"debit",is_postable:true,active:true},
{key:"1-2-4",code:"1540",name:"ماشین آلات",nature:"debit",is_postable:true,active:true},
{key:"1-2-5",code:"1550",name:"تجهیزات دفتر",nature:"debit",is_postable:true,active:true},
{key:"1-2-6",code:"1560",name:"کمپیوتر",nature:"debit",is_postable:true,active:true},
{key:"1-2-7",code:"1570",name:"جنراتور",nature:"debit",is_postable:true,active:true},
{key:"1-2-8",code:"1580",name:"وسایل مخابرات",nature:"debit",is_postable:true,active:true},
{key:"1-2-9",code:"1590",name:"استهلاک جمع شده",nature:"credit",is_postable:true,active:true}
]
}

]

},

/* ===================== LIABILITIES ===================== */

{
key:"2",
code:"2000",
name:"بدهی‌ها",
nature:"credit",
is_postable:false,
active:true,
children:[

{
key:"2-1",
code:"2100",
name:"بدهی جاری",
nature:"credit",
is_postable:false,
active:true,
children:[
{key:"2-1-1",code:"2110",name:"قرض به فروشندگان",nature:"credit",is_postable:true,active:true},
{key:"2-1-2",code:"2120",name:"مالیه دولت",nature:"credit",is_postable:true,active:true},
{key:"2-1-3",code:"2130",name:"حقوق پرداختنی",nature:"credit",is_postable:true,active:true},
{key:"2-1-4",code:"2140",name:"کرایه پرداختنی",nature:"credit",is_postable:true,active:true},
{key:"2-1-5",code:"2150",name:"پیش دریافت از مشتری",nature:"credit",is_postable:true,active:true}
]
},

{
key:"2-2",
code:"2200",
name:"بدهی بلندمدت",
nature:"credit",
is_postable:false,
active:true,
children:[
{key:"2-2-1",code:"2210",name:"قرض بانکی",nature:"credit",is_postable:true,active:true},
{key:"2-2-2",code:"2220",name:"قرض سرمایه گذاری",nature:"credit",is_postable:true,active:true}
]
}

]

},

/* ===================== EQUITY ===================== */

{
key:"3",
code:"3000",
name:"سرمایه",
nature:"credit",
is_postable:false,
active:true,
children:[
{key:"3-1",code:"3100",name:"سرمایه مالک",nature:"credit",is_postable:true,active:true},
{key:"3-2",code:"3200",name:"سود ذخیره",nature:"credit",is_postable:true,active:true},
{key:"3-3",code:"3300",name:"برداشت مالک",nature:"debit",is_postable:true,active:true},
{key:"3-4",code:"3400",name:"سرمایه شریک",nature:"credit",is_postable:true,active:true}
]
},

/* ===================== REVENUE ===================== */

{
key:"4",
code:"4000",
name:"درآمد",
nature:"credit",
is_postable:false,
active:true,
children:[
{key:"4-1",code:"4100",name:"فروش کالا",nature:"credit",is_postable:true,active:true},
{key:"4-2",code:"4200",name:"درآمد خدمات",nature:"credit",is_postable:true,active:true},
{key:"4-3",code:"4300",name:"درآمد ترمیمات",nature:"credit",is_postable:true,active:true},
{key:"4-4",code:"4400",name:"درآمد کرایه",nature:"credit",is_postable:true,active:true},
{key:"4-5",code:"4500",name:"درآمد متفرقه",nature:"credit",is_postable:true,active:true}
]
},

/* ===================== EXPENSE ===================== */

{
key:"5",
code:"5000",
name:"هزینه‌ها",
nature:"debit",
is_postable:false,
active:true,
children:[

{
key:"5-1",
code:"5100",
name:"هزینه اداره",
nature:"debit",
is_postable:false,
active:true,
children:[
{key:"5-1-1",code:"5110",name:"کرایه دفتر",nature:"debit",is_postable:true,active:true},
{key:"5-1-2",code:"5120",name:"برق",nature:"debit",is_postable:true,active:true},
{key:"5-1-3",code:"5130",name:"آب",nature:"debit",is_postable:true,active:true},
{key:"5-1-4",code:"5140",name:"انترنت",nature:"debit",is_postable:true,active:true},
{key:"5-1-5",code:"5150",name:"تیلفون",nature:"debit",is_postable:true,active:true},
{key:"5-1-6",code:"5160",name:"قرطاسیه",nature:"debit",is_postable:true,active:true}
]
}

]

}

]);

return { data, setData };

}