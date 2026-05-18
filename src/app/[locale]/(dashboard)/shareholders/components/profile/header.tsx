// @ts-nocheck
"use client";
// @ts-nocheck
// ================================ imports ============================
import React, { useState } from "react";
import {
  Popconfirm,
  Popover,
  Switch,
  Tooltip,
  message,
  Spin,
  Button,
  Divider,
  Modal,
  Skeleton,
} from "antd";
import {
  InfoCircleOutlined,
  EditOutlined,
  DollarCircleOutlined,
  PlusCircleOutlined,
  MinusCircleOutlined,
  SwapOutlined,
  BankOutlined,
  MoreOutlined,
  UserOutlined,
} from "@ant-design/icons";
// Import action components
import DividendAction from "./actions/DividendAction";
import AddShareAction from "./actions/encreaseShare";
import ReduceShareAction from "./actions/ReduceShareAction";
import { Dropdown } from "antd";
import Edit from "./actions/edit";
import { updateProfile } from "../../services/profileService";
import { Phone } from "lucide-react";
import { CiLocationOn } from "react-icons/ci";
// ========================== end of imports ==========================

// ============================ logic and functions ============================

// ============================ logic and functions ============================
// Helper: Find value by label for clarity

// ACCA: Profile header is key for identifying shareholder and status in ERP
// UI logic: Responsive, clean, with popover for status explanation

// Helper to get value by label from profile.information
function getValue(infoArr, label) {
  if (!Array.isArray(infoArr)) return "";

  const found = infoArr.find((i) => i.label === label);

  return found ? found.value : "";
}

export default function Header({ profile, setDate }) {
  // Defensive: If profile is not loaded, render skeleton loading
  if (!profile || !profile.information) {
    return (
      <div className="flex justify-center items-center h-32 w-full">
        <Skeleton.Avatar active size={64} shape="circle" className="mx-4" />
        <div className="flex-1">
          <Skeleton
            active
            paragraph={{ rows: 2, width: [120, 180] }}
            title={{ width: 120 }}
          />
        </div>
      </div>
    );
  }

  const [loading, setLoading] = useState(false); // For status switch
  const [editOpen, setEditOpen] = useState(false); // For edit modal
  const [editData, setEditData] = useState(null); // Data for edit modal
  const [error, setError] = useState(null); // For error state
  const [actionModal, setActionModal] = useState(null); // null or one of: 'dividend', 'add-share', ...
  const [payment_loading, setPaymentLoading] = useState(false); // For payment action

  // payment handler
  const payment_handler = async () => {
    setPaymentLoading(true);
    setTimeout(() => {
      setPaymentLoading(false);
    }, 2000);
  };

  // Handler: Open edit modal
  const handleEdit = () => {
    setEditData(profile);
    setEditOpen(true);
  };

  // Handler: Toggle shareholder status (فعال/غیرفعال)
  const handleStatusChange = async (checked) => {
    setLoading(true);
    setError(null);
    try {
      // Backend: update status
      await updateProfile(profile.id, {
        state: checked ? "فعال" : "غیرفعال",
      });
      // Update parent state
      setDate((prev) => {
        // Update information array immutably
        const newInfo = prev.information.map((item) =>
          item.label === "state"
            ? { ...item, value: checked ? "فعال" : "غیرفعال" }
            : item,
        );
        return { ...prev, information: newInfo };
      });
      message.success("وضعیت سهامدار با موفقیت تغییر کرد");
    } catch (err) {
      setError("خطا در تغییر وضعیت سهامدار");
      message.error("خطا در تغییر وضعیت سهامدار");
    } finally {
      setLoading(false);
    }
  };

  // Handler: Close edit modal
  const handleEditClose = () => {
    setEditOpen(false);
    setEditData(null);
  };

  // Handler: After edit success, update parent
  const handleEditSuccess = (updatedProfile) => {
    setDate((prev) => ({ ...prev, information: updatedProfile }));
    setEditOpen(false);
    setEditData(null);
    message.success("اطلاعات سهامدار با موفقیت ویرایش شد");
  };

  console.log(profile);

  // ACCA Dropdown Menu: AntD v5+ requires 'menu' prop with items array
  const accaMenuItems = [
    {
      key: "status",
      label: (
        <Popconfirm
          title="آیا مطمئن هستید که وضعیت را تغییر می‌دهید؟"
          onConfirm={() =>
            handleStatusChange(
              getValue(profile.information, "state") !== "فعال",
            )
          }
          okText="بله"
          cancelText="خیر"
        >
          <Switch
            checked={getValue(profile.information, "state") === "فعال"}
            size="large"
            loading={loading}
            onChange={() => {}}
            className="bg-gray-200"
            checkedChildren="فعال"
            unCheckedChildren="غیرفعال"
            style={{ marginRight: 4 }}
          />
        </Popconfirm>
      ),
    },
    {
      key: "Edit",
      icon: <EditOutlined />,
      label: (
        <Popover content={<span>ویرایش اطلاعات سهامدار</span>}>ویرایش</Popover>
      ),
      onClick: () => handleEdit(),
    },
    {
      key: "dividend",
      icon: <DollarCircleOutlined />,
      label: "پرداخت مفاد",
      onClick: () => setActionModal("dividend"),
    },
    {
      key: "add-share",
      icon: <PlusCircleOutlined />,
      label: "افزودن سهام",
      onClick: () => setActionModal("add-share"),
    },
    {
      key: "reduce-share",
      icon: <MinusCircleOutlined />,
      label: "برداشت از سهام",
      onClick: () => setActionModal("reduce-share"),
    },
  ];

  // UI: Responsive Ant Design + Tailwind, popover for status, edit modal
  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 mb-6 ">
      {/*  Shareholder info */}
      <span>
        <UserOutlined
          className="text-green-500 bg-gray-200 text-[50px] rounded-full p-4 "
          size={24}
        />
      </span>
      <div className="flex flex-col gap-1 ">
        <div className="flex">
          <span className="text-lg font-bold flex items-center gap-2 "></span>
          <span className="text-lg font-bold flex items-center gap-2 ">
            {getValue(profile.information, "name")}{" "}
            {getValue(profile.information, "last_name")}
          </span>
        </div>
        {/* Error state */}
        {error && <span className="text-xs text-red-500 mt-1">{error}</span>}

        <span className="text-sm text-gray-500 flex items-center gap-1">
          <CiLocationOn size={22} />
          {getValue(profile.information, "province")},{" "}
          {getValue(profile.information, "district")}
        </span>
        <span className="text-sm text-gray-500 flex items-center gap-1">
          <Phone size={16} />
          {getValue(profile.information, "phone")}
        </span>
      </div>

      {/* Name and status */}
      <div className="flex flex-col items-center gap-2 flex-1"></div>

      {/* Right: ACCA/ERP Action Buttons and controls as dropdown */}
      <div className="flex flex-col items-center w-full max-w-sm">
        <div className="flex gap-2 w-full justify-end items-end flex-col">
          {/* ACCA Actions Dropdown (AntD v5+) */}
          <Dropdown
            autoAdjustOverflow={true}
            arrow={false}
            menu={{
              items: accaMenuItems,
              onClick: ({ key }) => {
                const item = accaMenuItems.find((i) => i.key === key);
                if (item && typeof item.onClick === "function") item.onClick();
              },
            }}
            trigger={["click"]}
          >
            <Button
              type="default"
              icon={<MoreOutlined />}
              size="middle"
            ></Button>
          </Dropdown>
        </div>
      </div>

      {/* Edit Modal (feature-based, UI only) */}
      {editOpen && (
        <Edit
          open={editOpen}
          onClose={handleEditClose}
          profile={profile.information}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Action Modals (feature-based, minimal modal) */}
      {actionModal === "dividend" && (
        <Modal
          title="pay profit"
          open
          footer={null}
          onCancel={() => setActionModal(null)}
          centered
          destroyOnClose
        >
          <DividendAction
            onSuccess={() => setActionModal(null)}
            profile={profile}
            payment_handler={payment_handler}
            payment_loading={payment_loading}
          />
        </Modal>
      )}
      {actionModal === "add-share" && (
        <Modal
          title="افزایش سهام"
          open
          footer={null}
          onCancel={() => setActionModal(null)}
          centered
          destroyOnClose
        >
          <AddShareAction
            onSuccess={() => setActionModal(null)}
            shareholderId={profile.id}
            profile={profile}
            prevFund={parseFloat(getValue(profile.information, "capital")) || 0}
          />
        </Modal>
      )}
      {actionModal === "reduce-share" && (
        <Modal
          title="برداشت از سرمایه"
          open
          footer={null}
          onCancel={() => setActionModal(null)}
          centered
          destroyOnClose
        >
          <ReduceShareAction
            onSuccess={() => setActionModal(null)}
            shareholderId={profile.id}
            profile={profile}
          />
        </Modal>
      )}
    </div>
  );
}
