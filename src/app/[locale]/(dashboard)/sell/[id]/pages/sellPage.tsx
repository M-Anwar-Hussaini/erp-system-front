// @ts-nocheck
  'use client'

  import { useAppTranslations } from '@/hooks/use-app-translations';
  import SidebarSales from "../components/sellPageComponents/SidebarSales";
  import ChooseProduct from "../components/sellPageComponents/ChooseProduct";
  import ChooseCustomer from "../components/sellPageComponents/ChooseCustomer";
  import SellAmount from "../components/sellPageComponents/SellAmount";
  import React, { useState, useEffect } from "react";
  import { Layout, Spin, Row, Col, Card, theme as antdTheme, Tabs } from "antd";

  const { useToken } = antdTheme;

  export default function SellPage({isOpenChooseProduct,setIsOpenChooseProduct,openCustomerBox,setOpenCustomerBox}) {

    const { darkmode, dir, mobileMenuOpen, setMobileMenuOpen } = useAppTranslations();
    const { token } = useToken();

    const [activePanel, setActivePanel] = useState(null);
    const [loading, setLoading] = useState(true);

    // ----- Tab-state synchronized variables -----
    const [query, setQuery] = useState( "");
    const [queryCustomer, setQueryCustomer] = useState( "");
    const [selected, setSelected] = useState( {});
    const [selectedCustomer, setSelectedCustomer] = useState( null);
    const [selectCustomerFlg, setSelectCustomerFlg] = useState( false);
    const [showSellAmountModel, setShowSellAmountModel] = useState( false);
    const [customers, setCustomers] = useState( []);
    const [items, setItems] = useState( []);
    const [totalPurchase, setTotalPurchase] = useState( 0);
    const [salesData, setSalesData] = useState( {});
  const [products, setProducts] = useState([]);
 






    // ----- Loading simulation -----
    useEffect(() => {
      const timer = setTimeout(() => setLoading(false), 1500);
      return () => clearTimeout(timer);
    }, []);

  useEffect(() => {
    const cached = localStorage.getItem("products");

    if (cached) {
      setProducts(JSON.parse(cached));
      return;
    }

    const data = Array.from({ length: 10000 }, (_, index) => ({
      id: (100000 + index).toString(),
      name: `Product${index + 1}`,
      barcode: `BC-${100000 + index}`,
      stock: Math.floor(Math.random() * 500),
      costPrice: Math.floor(Math.random() * 5000) + 100,
    }));

    localStorage.setItem("products", JSON.stringify(data));
    setProducts(data);
  }, []);



  const customerList = React.useMemo(() => ([
    { id: 1, name: "Guest Customer" },
    { id: 2, name: "Ali Reza" },
    { id: 3, name: "Sara Ahmadi" },
    { id: 4, name: "Mohammad Karimi" },
  ]), []);


  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null; // ⬅️ بسیار مهم
  }


    return (
      <div style={{ padding: 0 }} onClick={()=>{setIsOpenChooseProduct(false); setOpenCustomerBox(false)}}>
      
          <div className="flex justify-between mt-0 gap-3">
            {/* Main Column */}
            <div className="w-full">
              <div className="flex justify-between gap-2 px-0">
                <ChooseProduct
                  query={query}
                  setQuery={setQuery}
                  selected={selected}
                  setSelected={setSelected}
                  setselectCustomerflg={setSelectCustomerFlg}
                  activePanel={activePanel}
                  setActivePanel={setActivePanel}
                  setopenCustomerBox={setOpenCustomerBox}
                  isOpen={isOpenChooseProduct}
                  setIsOpen={setIsOpenChooseProduct}
                  setshowSellAmountModel={setShowSellAmountModel}
                  products={products}
                />

                {selectCustomerFlg && (
                  <Col>
                    <ChooseCustomer
                      setisOpenChooseProduct={setIsOpenChooseProduct}
                      query={queryCustomer}
                      setQuery={setQueryCustomer}
                      setCustomers={setCustomers}
                      selected={selectedCustomer}
                      open={openCustomerBox}
                      setOpen={setOpenCustomerBox}
                      setSelected={setSelectedCustomer}
                      customers={customerList}
                      activePanel={activePanel}
                      setActivePanel={setActivePanel}
                    />
                  </Col>
                )}
              </div>

              <div className="mt-6">
                {showSellAmountModel ? (
                  <SellAmount
                  setselectCustomerflg={setSelectCustomerFlg}
                    selectedProduct={selected}
                    setTotalPurchase={setTotalPurchase}
                    items={items}
                    setItems={setItems}
                    setshowSellAmountModel={setShowSellAmountModel}
                    productData={products}
                  />
                ) : (
                <div
        style={{
          textAlign: 'center',
          opacity: 0.9,
          fontSize:"30px",
          fontWeight:"bold",
          marginTop:"100px",
          padding: '40px 30px',
        }}
      >
          محصول    انتخاب کنید
      </div>
                )}
              </div>
            </div>

            {/* Sidebar Sales */}
            {selectCustomerFlg &&(

              <Col>
              <SidebarSales
                selectedcustomer={selectedCustomer}
                totalPurchase={totalPurchase}
                itemsList={items}
                />
            </Col>
              )}
          </div>
      </div>
    );
  }