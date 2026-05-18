// @ts-nocheck
// stockService.js
// This service handles all stock-related API calls and data management
// It provides mock data for products, which can be replaced with real API calls later

// Mock data for products
const mockProducts = [
  {
    id: 1,
    sku: "SKU001",
    name: "کابل USB",
    category: "الکترونیک",
    unit: "عدد",
    warehouse: "انبار مرکزی",
    physicalQty: 20,
    minQty: 30,
    unitPrice: 10000,
    expiryDate: null,
    isActive: true,
    bills: [
      {
        billNo: "B-1001",
        supplier: "شرکت الف",
        qty: 50,
        unitPrice: 9000,
        date: "2025-01-10",
      },
      {
        billNo: "B-1020",
        supplier: "شرکت ب",
        qty: 50,
        unitPrice: 11000,
        date: "2025-02-05",
      },
    ],
    sales: [
      {
        billNo: "S-1001",
        customer: "مشتری الف",
        qty: 30,
        unitPrice: 12000,
        date: "2025-03-10",
      },
      {
        billNo: "S-1020",
        customer: "مشتری ب",
        qty: 20,
        unitPrice: 13000,
        date: "2025-04-05",
      },
    ],
  },
  {
    id: 2,
    sku: "SKU002",
    name: "گوشت",
    category: "خوراکی",
    unit: "کیلو",
    warehouse: "انبار مرکزی",
    physicalQty: 40,
    minQty: 10,
    unitPrice: 200000,
    expiryDate: "2026-03-01",
    isActive: true,
    bills: [
      {
        billNo: "B-2001",
        supplier: "قصابی مرکزی",
        qty: 20,
        unitPrice: 190000,
        date: "2025-02-01",
      },
      {
        billNo: "B-2010",
        supplier: "قصابی ممتاز",
        qty: 20,
        unitPrice: 210000,
        date: "2025-02-15",
      },
    ],
    sales: [
      {
        billNo: "S-2001",
        customer: "مشتری الف",
        qty: 10,
        unitPrice: 220000,
        date: "2025-03-01",
      },
    ],
  },
];

// Function to fetch all inventory data
// This simulates an API call and returns a promise
export const fetchInventory = () =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockProducts);
    }, 500);
  });

// Function to fetch a single product by ID
// This simulates an API call and returns a promise
export const fetchProductById = (id) =>
  new Promise((resolve, reject) => {
    console.log("fetchProductById called with id:", id, "type:", typeof id);
    console.log("mockProducts:", mockProducts);
    console.log("mockProducts.length:", mockProducts.length);
    if (mockProducts.length > 0) {
      console.log("mockProducts[0]:", mockProducts[0]);
      console.log("mockProducts[0].id:", mockProducts[0].id, "type:", typeof mockProducts[0].id);
    }
    const parsedId = parseInt(id);
    console.log("parsedId:", parsedId, "type:", typeof parsedId);
    setTimeout(() => {
        const product = mockProducts.find((p) => {
          console.log("Checking p.id:", p.id, "type:", typeof p.id, "vs parsedId:", parsedId, "equal?", p.id === parsedId);
          return p.id === parsedId;
        });
        console.log("Fetched product by ID:", product); // Debug log
      if (product) {
        resolve(product);
      } else {
        reject(new Error("محصول یافت نشد"));
      }
    }, 500);
  });

// Function to get all products (for direct access if needed)
export const getAllProducts = () => mockProducts;