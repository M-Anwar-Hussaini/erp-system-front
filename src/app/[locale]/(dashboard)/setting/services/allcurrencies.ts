// @ts-nocheck
// Complete list of world currencies with country codes
const allCurrencies = [
  {
    code: "USD",
    name: "دلار آمریکا",
    country: "ایالات متحده",
    countryCode: "US",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "EUR", name: "یورو", country: "اتحادیه اروپا", countryCode: "EU",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "AFN", name: "افغانی", country: "افغانستان", countryCode: "AF",
    is_Base:true,is_active:true
   },
  { code: "GBP", name: "پوند انگلیس", country: "بریتانیا", countryCode: "GB",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "JPY", name: "ین ژاپن", country: "ژاپن", countryCode: "JP",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "CAD", name: "دلار کانادا", country: "کانادا", countryCode: "CA",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "AUD",
    name: "دلار استرالیا",
    country: "استرالیا",
    countryCode: "AU",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "CHF", name: "فرانک سوئیس", country: "سوئیس", countryCode: "CH",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "CNY", name: "یوان چین", country: "چین", countryCode: "CN",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "INR", name: "روپیه هند", country: "هند", countryCode: "IN",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "BRL", name: "رئال برزیل", country: "برزیل", countryCode: "BR",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "RUB", name: "روبل روسیه", country: "روسیه", countryCode: "RU",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "ZAR",
    name: "راند آفریقای جنوبی",
    country: "آفریقای جنوبی",
    countryCode: "ZA",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "KRW",
    name: "وون کره جنوبی",
    country: "کره جنوبی",
    countryCode: "KR",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "MXN", name: "پزوی مکزیک", country: "مکزیک", countryCode: "MX",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SGD", name: "دلار سنگاپور", country: "سنگاپور", countryCode: "SG",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "NZD",
    name: "دلار نیوزیلند",
    country: "نیوزیلند",
    countryCode: "NZ",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "TRY", name: "لیر ترکیه", country: "ترکیه", countryCode: "TR",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SEK", name: "کرون سوئد", country: "سوئد", countryCode: "SE",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "NOK", name: "کرون نروژ", country: "نروژ", countryCode: "NO",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "DKK", name: "کرون دانمارک", country: "دانمارک", countryCode: "DK",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "PLN", name: "زلوتی لهستان", country: "لهستان", countryCode: "PL",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "THB", name: "بات تایلند", country: "تایلند", countryCode: "TH",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "MYR", name: "رینگیت مالزی", country: "مالزی", countryCode: "MY",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "IDR", name: "روپیه اندونزی", country: "اندونزی", countryCode: "ID",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "PHP", name: "پزوی فیلیپین", country: "فیلیپین", countryCode: "PH",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "VND", name: "دونگ ویتنام", country: "ویتنام", countryCode: "VN",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "EGP", name: "پوند مصر", country: "مصر", countryCode: "EG",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "SAR",
    name: "ریال عربستان",
    country: "عربستان سعودی",
    countryCode: "SA",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "AED",
    name: "درهم امارات",
    country: "امارات متحده عربی",
    countryCode: "AE",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "ILS", name: "شکل اسرائیل", country: "اسرائیل", countryCode: "IL",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "PKR", name: "روپیه پاکستان", country: "پاکستان", countryCode: "PK",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "BDT", name: "تاکای بنگلادش", country: "بنگلادش", countryCode: "BD",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "LKR",
    name: "روپیه سریلانکا",
    country: "سریلانکا",
    countryCode: "LK",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "NPR", name: "روپیه نپال", country: "نپال", countryCode: "NP",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "IRR", name: "ریال ایران", country: "ایران", countryCode: "IR",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "IQD", name: "دینار عراق", country: "عراق", countryCode: "IQ",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "JOD", name: "دینار اردن", country: "اردن", countryCode: "JO",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "LBP", name: "پوند لبنان", country: "لبنان", countryCode: "LB",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SYP", name: "پوند سوریه", country: "سوریه", countryCode: "SY",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "YER", name: "ریال یمن", country: "یمن", countryCode: "YE",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "OMR", name: "ریال عمان", country: "عمان", countryCode: "OM",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "QAR", name: "ریال قطر", country: "قطر", countryCode: "QA",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "BHD", name: "دینار بحرین", country: "بحرین", countryCode: "BH",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "KWD", name: "دینار کویت", country: "کویت", countryCode: "KW",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "DZD", name: "دینار الجزایر", country: "الجزایر", countryCode: "DZ",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "MAD", name: "درهم مراکش", country: "مراکش", countryCode: "MA",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "TND", name: "دینار تونس", country: "تونس", countryCode: "TN",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "LYD", name: "دینار لیبی", country: "لیبی", countryCode: "LY",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SDG", name: "پوند سودان", country: "سودان", countryCode: "SD",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "ETB", name: "بیر اتیوپی", country: "اتیوپی", countryCode: "ET",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "KES", name: "شیلینگ کنیا", country: "کنیا", countryCode: "KE",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "TZS",
    name: "شیلینگ تانزانیا",
    country: "تانزانیا",
    countryCode: "TZ",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "UGX",
    name: "شیلینگ اوگاندا",
    country: "اوگاندا",
    countryCode: "UG",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "GHS", name: "سدی غنا", country: "غنا", countryCode: "GH",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "XOF",
    name: "فرانک CFA غرب آفریقا",
    country: "اتحادیه غرب آفریقا",
    countryCode: "SN",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "XAF",
    name: "فرانک CFA مرکز آفریقا",
    country: "اتحادیه مرکز آفریقا",
    countryCode: "CM",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "ZMW", name: "کوانزای زامبیا", country: "زامبیا", countryCode: "ZM",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "MZN",
    name: "متیکال موزامبیک",
    country: "موزامبیک",
    countryCode: "MZ",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "ZWL",
    name: "دلار زیمبابوه",
    country: "زیمبابوه",
    countryCode: "ZW",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "BWP",
    name: "پولای بوتسوانا",
    country: "بوتسوانا",
    countryCode: "BW",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "NAD", name: "دلار نامیبیا", country: "نامیبیا", countryCode: "NA",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "SZL",
    name: "لیلانگنی سوازیلند",
    country: "سوازیلند",
    countryCode: "SZ",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "LSL", name: "لوتی لسوتو", country: "لسوتو", countryCode: "LS",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "MGA",
    name: "آریاری ماداگاسکار",
    country: "ماداگاسکار",
    countryCode: "MG",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "MUR", name: "روپیه موریس", country: "موریس", countryCode: "MU",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SCR", name: "روپیه سیشل", country: "سیشل", countryCode: "SC",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "KMF", name: "فرانک قمر", country: "قمر", countryCode: "KM",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "DJF", name: "فرانک جیبوتی", country: "جیبوتی", countryCode: "DJ",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SOS", name: "شیلینگ سومالی", country: "سومالی", countryCode: "SO",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "ERN", name: "ناکفا اریتره", country: "اریتره", countryCode: "ER",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "RWF", name: "فرانک رواندا", country: "رواندا", countryCode: "RW",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "BIF", name: "فرانک بوروندی", country: "بوروندی", countryCode: "BI",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "CDF", name: "فرانک کنگو", country: "کنگو", countryCode: "CD",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "GNF", name: "فرانک گینه", country: "گینه", countryCode: "GN",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "SLL",
    name: "لئون سیرالئون",
    country: "سیرالئون",
    countryCode: "SL",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "LRD", name: "دلار لیبریا", country: "لیبریا", countryCode: "LR",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "GMD", name: "دالاسی گامبیا", country: "گامبیا", countryCode: "GM",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "XCD",
    name: "دلار کارائیب شرقی",
    country: "کارائیب شرقی",
    countryCode: "AG",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "BBD",
    name: "دلار باربادوس",
    country: "باربادوس",
    countryCode: "BB",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "BSD", name: "دلار باهاما", country: "باهاما", countryCode: "BS",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "BZD", name: "دلار بلیز", country: "بلیز", countryCode: "BZ",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "KYD",
    name: "دلار جزایر کیمن",
    country: "جزایر کیمن",
    countryCode: "KY",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "FJD", name: "دلار فیجی", country: "فیجی", countryCode: "FJ",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "GYD", name: "دلار گویان", country: "گویان", countryCode: "GY",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "HTG", name: "گورد هائیتی", country: "هائیتی", countryCode: "HT",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "JMD",
    name: "دلار جامائیکا",
    country: "جامائیکا",
    countryCode: "JM",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "TTD",
    name: "دلار ترینیداد و توباگو",
    country: "ترینیداد و توباگو",
    countryCode: "TT",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "XPF",
    name: "فرانک CFP",
    country: "پلی‌نزی فرانسه",
    countryCode: "PF",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "ANG",
    name: "گیلدر آنتیل هلند",
    country: "آنتیل هلند",
    countryCode: "CW",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "AWG", name: "فلورین آروبا", country: "آروبا", countryCode: "AW",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "BMD", name: "دلار برمودا", country: "برمودا", countryCode: "BM",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "BTN", name: "نگولتروم بوتان", country: "بوتان", countryCode: "BT",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "CUC",
    name: "پزوی تبدیل‌پذیر کوبا",
    country: "کوبا",
    countryCode: "CU",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "CUP", name: "پزوی کوبا", country: "کوبا", countryCode: "CU",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "CVE",
    name: "اسکودو کیپ ورد",
    country: "کیپ ورد",
    countryCode: "CV",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "DJF", name: "فرانک جیبوتی", country: "جیبوتی", countryCode: "DJ",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "DOP",
    name: "پزوی دومینیکن",
    country: "جمهوری دومینیکن",
    countryCode: "DO",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "FKP",
    name: "پوند جزایر فالکلند",
    country: "جزایر فالکلند",
    countryCode: "FK",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "GIP",
    name: "پوند جبل‌الطارق",
    country: "جبل‌الطارق",
    countryCode: "GI",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "GMD", name: "دالاسی گامبیا", country: "گامبیا", countryCode: "GM",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "GTQ",
    name: "کتزال گواتمالا",
    country: "گواتمالا",
    countryCode: "GT",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "HNL",
    name: "لمپیرا هندوراس",
    country: "هندوراس",
    countryCode: "HN",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "HRK", name: "کونا کرواسی", country: "کرواسی", countryCode: "HR",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "HUF",
    name: "فورینت مجارستان",
    country: "مجارستان",
    countryCode: "HU",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "ISK", name: "کرونا ایسلند", country: "ایسلند", countryCode: "IS",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "KGS",
    name: "سوم قرقیزستان",
    country: "قرقیزستان",
    countryCode: "KG",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "KHR", name: "ریل کامبوج", country: "کامبوج", countryCode: "KH",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "KMF", name: "فرانک قمر", country: "قمر", countryCode: "KM",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "KPW",
    name: "وون کره شمالی",
    country: "کره شمالی",
    countryCode: "KP",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "KZT",
    name: "تنگه قزاقستان",
    country: "قزاقستان",
    countryCode: "KZ",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "LAK", name: "کیپ لائوس", country: "لائوس", countryCode: "LA",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "LKR",
    name: "روپیه سریلانکا",
    country: "سریلانکا",
    countryCode: "LK",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "MKD",
    name: "دینار مقدونیه",
    country: "مقدونیه شمالی",
    countryCode: "MK",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "MMK", name: "کیات میانمار", country: "میانمار", countryCode: "MM",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "MNT", name: "توگریک مغولستان", country: "مغولستان", countryCode: "MN",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "MOP", name: "پاتاکای ماکائو", country: "ماکائو", countryCode: "MO",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "MRO", name: "اوگویا موریتانی", country: "موریتانی", countryCode: "MR",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "MVR", name: "روفیه مالدیو", country: "مالدیو", countryCode: "MV",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "MWK", name: "کوانزای مالاوی", country: "مالاوی", countryCode: "MW",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "MZN", name: "متیکال موزامبیک", country: "موزامبیک", countryCode: "MZ",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "NIO",
    name: "کوردوبای نیکاراگوئه",
    country: "نیکاراگوئه",
    countryCode: "NI",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "NPR", name: "روپیه نپال", country: "نپال", countryCode: "NP",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "PAB", name: "بالبوآ پاناما", country: "پاناما", countryCode: "PA",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "PEN", name: "سول پرو", country: "پرو", countryCode: "PE",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "PGK",
    name: "کینای پاپوآ گینه نو",
    country: "پاپوآ گینه نو",
    countryCode: "PG",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "PYG", name: "گوارانی پاراگوئه", country: "پاراگوئه", countryCode: "PY",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "RON", name: "لئوی رومانی", country: "رومانی", countryCode: "RO",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "RSD", name: "دینار صربستان", country: "صربستان", countryCode: "RS",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "RUB", name: "روبل روسیه", country: "روسیه", countryCode: "RU",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "SBD",
    name: "دلار جزایر سلیمان",
    country: "جزایر سلیمان",
    countryCode: "SB",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "SCR", name: "روپیه سیشل", country: "سیشل", countryCode: "SC",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SDG", name: "پوند سودان", country: "سودان", countryCode: "SD",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SHP", name: "پوند سنت هلنا", country: "سنت هلنا", countryCode: "SH",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SLL", name: "لئون سیرالئون", country: "سیرالئون", countryCode: "SL",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SOS", name: "شیلینگ سومالی", country: "سومالی", countryCode: "SO",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SRD", name: "دلار سورینام", country: "سورینام", countryCode: "SR",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SSP", name: "پوند سودان جنوبی", country: "سودان جنوبی", countryCode: "SS",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "STD",
    name: "دوبرای سائوتومه و پرنسیپ",
    country: "سائوتومه و پرنسیپ",
    countryCode: "🇸🇹",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "SVC", name: "کولون السالوادور", country: "السالوادور", countryCode: "🇸🇻",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SYP", name: "پوند سوریه", country: "سوریه", countryCode: "🇸🇾",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "SZL", name: "لیلانگنی سوازیلند", country: "سوازیلند", countryCode: "🇸🇿",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "TJS", name: "سامانی تاجیکستان", country: "تاجیکستان", countryCode: "🇹🇯",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "TMT", name: "مانات ترکمنستان", country: "ترکمنستان", countryCode: "🇹🇲",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "TND", name: "دینار تونس", country: "تونس", countryCode: "🇹🇳",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "TOP", name: "پاآنگای تونگا", country: "تونگا", countryCode: "🇹🇴",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "TRY", name: "لیر ترکیه", country: "ترکیه", countryCode: "🇹🇷",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "TWD", name: "دلار جدید تایوان", country: "تایوان", countryCode: "🇹🇼",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "TZS", name: "شیلینگ تانزانیا", country: "تانزانیا", countryCode: "🇹🇿",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "UAH", name: "هریونیای اوکراین", country: "اوکراین", countryCode: "🇺🇦",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "UGX", name: "شیلینگ اوگاندا", country: "اوگاندا", countryCode: "🇺🇬",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "UYU", name: "پزوی اوروگوئه", country: "اوروگوئه", countryCode: "🇺🇾",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "UZS", name: "سوم ازبکستان", country: "ازبکستان", countryCode: "🇺🇿",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "VEF", name: "بولیوار ونزوئلا", country: "ونزوئلا", countryCode: "🇻🇪",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "VND", name: "دونگ ویتنام", country: "ویتنام", countryCode: "🇻🇳",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "VUV", name: "واتو وانواتو", country: "وانواتو", countryCode: "🇻🇺",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "WST", name: "تالای ساموآ", country: "ساموآ", countryCode: "🇼🇸",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "XAF",
    name: "فرانک CFA مرکز آفریقا",
    country: "اتحادیه مرکز آفریقا",
    countryCode: "xaf",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "XCD",
    name: "دلار کارائیب شرقی",
    country: "کارائیب شرقی",
    countryCode: "xcd",
    is_Base:false , is_Active:false,rate:1
  },
  {
    code: "XOF",
    name: "فرانک CFA غرب آفریقا",
    country: "اتحادیه غرب آفریقا",
    countryCode: "xof",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "XPF", name: "فرانک CFP", country: "پلی‌نزی فرانسه", countryCode: "🇵🇫",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "YER", name: "ریال یمن", country: "یمن", countryCode: "🇾🇪",
    is_Base:false , is_Active:false,rate:1
   },
  {
    code: "ZAR",
    name: "راند آفریقای جنوبی",
    country: "آفریقای جنوبی",
    countryCode: "🇿🇦",
    is_Base:false , is_Active:false,rate:1
  },
  { code: "ZMW", name: "کوانزای زامبیا", country: "زامبیا", countryCode: "🇿🇲",
    is_Base:false , is_Active:false,rate:1
   },
  { code: "ZWL", name: "دلار زیمبابوه", country: "زیمبابوه", countryCode: "🇿🇼",
    is_Base:false , is_Active:false,rate:1
   },
];

export default allCurrencies;