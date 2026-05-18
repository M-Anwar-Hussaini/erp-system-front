// @ts-nocheck
"use client";
// @ts-nocheck
import React, { useState } from "react";
import { Button, Divider, message } from "antd";
import Add_new from "./add_new";

// Header for the Project List page.
// - Shows page title and an 'Create Project' button.
// - Opens the Add_new modal and handles the created project callback.
const Header = ({ onCreated }) => {
  const [open, setOpen] = useState(false);

  const openModal = () => setOpen(true);
  const closeModal = () => setOpen(false);

  /**
   * Handles the creation of a new project.
   *
   * @param {any} project - The project object to be created.
   */
  const handleCreate = (project) => {
    // Notify user and bubble up the created project to parent if provided
    message.success("پروژه با موفقیت ایجاد شد");
    closeModal();
    if (onCreated) onCreated(project);
  };

  return (
    <>
      <div className="p-4 flex justify-between h-10 items-center mt-4">
        <h1 className="text-2xl font-bold">لیست پروژه‌ها</h1>
        <Button type="primary" onClick={openModal}>
          ایجاد پروژه
        </Button>
      </div>
      <Divider />
      <Add_new open={open} onClose={closeModal} onCreate={handleCreate} />
    </>
  );
};

export default Header;
