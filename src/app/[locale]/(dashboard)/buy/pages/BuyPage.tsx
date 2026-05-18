// @ts-nocheck
  'use client'

  import { useAppTranslations } from '@/hooks/use-app-translations';
  import SidebarSales from "../components/buyPage/SidebarBuy";
  import ChooseProduct from "../components/buyPage/chooseProduct";
  import ChooseSupplier from "../components/buyPage/ChooseSupplier";
  import SellAmount from "../components/buyPage/BuyAmount";
  import React, { useState, useEffect } from "react";
  import { Layout, Spin, Row, Col, Card, theme as antdTheme } from "antd";

  const { useToken } = antdTheme;

  export default function SellPage({isOpenChooseProduct,setIsOpenChooseProduct,openSupplierBox,setOpenSupplierBox}) {

    const { darkmode, dir, mobileMenuOpen, setMobileMenuOpen } = useAppTranslations();
    const { token } = useToken();

    const [activePanel, setActivePanel] = useState(null);
    const [loading, setLoading] = useState(true);

    // ----- Tab-state synchronized variables -----
    const [query, setQuery] = useState( "");
    const [querySupplier, setQuerySupplier] = useState( "");
    const [selected, setSelected] = useState( {});
    const [selectedSupplier, setSelectedSupplier] = useState( null);
    const [selectSupplierFlg, setSelectSupplierFlg] = useState( true);
    const [showSellAmountModel, setShowSellAmountModel] = useState(true);
    const [Suppliers, setSuppliers] = useState( []);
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



  const SupplierList = React.useMemo(() => ([
    { id: 1, name: "Mohammad" },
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
      <div style={{ padding: 0 }} onClick={()=>{setIsOpenChooseProduct(false); setOpenSupplierBox(false)}}>
      
          <div className="flex justify-between mt-0 gap-3">
            {/* Main Column */}
            <div className="w-full">
              <div className="flex justify-between gap-2 px-0">
                <ChooseProduct
                  query={query}
                  setQuery={setQuery}
                  selected={selected}
                  setSelected={setSelected}
                  setselectSupplierflg={setSelectSupplierFlg}
                  activePanel={activePanel}
                  setActivePanel={setActivePanel}
                  setopenSupplierBox={setOpenSupplierBox}
                  isOpen={isOpenChooseProduct}
                  setIsOpen={setIsOpenChooseProduct}
                  setshowSellAmountModel={setShowSellAmountModel}
                  products={products}
                />

                {selectSupplierFlg && (
                  <Col>
                    <ChooseSupplier
                      setisOpenChooseProduct={setIsOpenChooseProduct}
                      query={querySupplier}
                      setQuery={setQuerySupplier}
                      setSuppliers={setSuppliers}
                      selected={selectedSupplier}
                      open={openSupplierBox}
                      setOpen={setOpenSupplierBox}
                      setSelected={setSelectedSupplier}
                      Suppliers={SupplierList}
                      activePanel={activePanel}
                      setActivePanel={setActivePanel}
                    />
                  </Col>
                )}
              </div>

              <div className="mt-6">
                {showSellAmountModel ? (
                  <SellAmount
                  setselectSupplierflg={setSelectSupplierFlg}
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
            {selectSupplierFlg &&(

              <Col>
              <SidebarSales
                selectedSupplier={selectedSupplier}
                totalPurchase={totalPurchase}
                itemsList={items}
                />
            </Col>
              )}
          </div>
      </div>
    );
  }