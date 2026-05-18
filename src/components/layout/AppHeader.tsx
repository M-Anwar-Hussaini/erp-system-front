// @ts-nocheck
"use client";
// @ts-nocheck

import { Layout, Button, ConfigProvider, theme, Space, Tooltip } from "antd";
import {
  CloudUploadOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import ProfileDropdown from "@/components/header/ProfileDropdown";
import NotificationsDropdown from "@/components/header/NotificationsDropdown";
import CurrencyDropdown from "@/components/header/CurrencyDropdown";
import { useAppTranslations } from '@/hooks/use-app-translations';
import Lottie from "lottie-react";
import backupAnimation from "@/lottie/upload.json";
import { useRef, useState } from "react";
import GlobalSearchPalette from "@/components/header/Search";
const { Header } = Layout;
const { defaultAlgorithm, darkAlgorithm } = theme;

export default function AppHeader({ collapsed, isMobile, onToggle }) {
  const { token } = theme.useToken();
  const { darkmode } = useAppTranslations();

  const [showOverlay, setShowOverlay] = useState(false);
  const lottieRef = useRef(null);

  const handleBackupClick = () => {
    setShowOverlay(true);
    setTimeout(() => {
      lottieRef.current?.play();
    }, 0);

    // اینجا می‌توانید API بکاپ را هم صدا بزنید
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
        token: {
          colorPrimary: "#2563eb",
          borderRadius: 12,
        },
      }}
    >
      {/* ===== Header ===== */}
      <Header
        style={{
          background: token.colorBgContainer,
          height: 66,
          position: "sticky",
          insetInlineStart: 0,
          top: 0,
          padding: 0,
        }}
        className="z-1000"
      >
        <div className="flex justify-between items-center px-4">
          <div>

          <Button
            type="text"
            icon={
              isMobile || collapsed ? (
                <MenuUnfoldOutlined style={{ fontSize: 20 }} />
              ) : (
                <MenuFoldOutlined style={{ fontSize: 20 }} />
              )
            }
            onClick={onToggle}
            />
          {/* use search component here */}
            </div>
          <div className="flex gap-5 items-center">
              <GlobalSearchPalette />
           
            <Tooltip placement="bottom" title="بکاپ گیری">
              <Space
                className="relative top-2.5"
                onClick={handleBackupClick}
                style={{ cursor: "pointer" }}
              >
                <CloudUploadOutlined
                  style={{ fontSize: 22, color: token.colorText }}
                />
              </Space>
            </Tooltip>

            <CurrencyDropdown />
            <NotificationsDropdown />
            <ProfileDropdown />
          </div>
        </div>
      </Header>

      {/* ===== Overlay + Center Lottie ===== */}
      {showOverlay && (
        <div
          className="fixed inset-0 z-9999 flex items-center justify-center"
          style={{
            background: "rgba(0,0,0,0.35)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div className=" ">
            <Lottie
              lottieRef={lottieRef}
              animationData={backupAnimation}
              loop={false}
              autoplay={false}
              style={{ width: 220, height: 220 }}
              onComplete={() => setShowOverlay(false)}
            />
          </div>
        </div>
      )}
    </ConfigProvider>
  );
}
