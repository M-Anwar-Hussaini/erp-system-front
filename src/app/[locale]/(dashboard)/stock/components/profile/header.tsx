// @ts-nocheck
"use client";
// @ts-nocheck
import { Button, Popover, Switch, Modal } from "antd";
import { Edit, User } from "lucide-react";
import React, { use, useEffect, useState } from "react";
import { AiOutlineProduct } from "react-icons/ai";
import { BsBox2 } from "react-icons/bs";
import EditProduct from "./actions/edit";

export default function Header({ params, product }) {
  const [state, setState] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);

  useEffect(() => {
    const fetchParams = async () => {
      const resolvedParams = await params;
      setState(resolvedParams.isActive);
      // Assuming 'isActive' is a boolean in params
   console.log("Resolved params in Header:", resolvedParams);
    };
    fetchParams();
  }, [params]);
  console.log(params);

  const handleEdit = () => {
    setEditModalVisible(true);
  };

  const handleEditCancel = () => {
    setEditModalVisible(false);
  };

  const handleUpdateProduct = (updatedProduct) => {
    // Handle product update logic here
    console.log("Updated product:", updatedProduct);
    setEditModalVisible(false);
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="rounded-full p-6  bg-gray-100">
          <BsBox2 className="text-4xl text-gray-500" />
        </div>
        <div className="flex flex-col gap-1 items-start">
          <h2 className="text-2xl font-bold flex gap-2 items-center ">
            نام محصول <span></span>
          </h2>
          <p className="text-gray-500">کد محصول: 12345</p>
        </div>
      </div>
      <div className="flex  gap-4 flex-row-reverse items-center">
        <Button type="primary" icon={<Edit size={12} />} onClick={handleEdit}>
          ویرایش
        </Button>
        <Switch
          checked={state}
          onChange={(checked) => {
            setState(checked);
          }}
          style={{ marginLeft: 16 }}
        />
      </div>
    
        <EditProduct
          product={product}
          onUpdate={handleUpdateProduct}
          open={editModalVisible}
          onClose={handleEditCancel}
        />
    </div>
  );
}
