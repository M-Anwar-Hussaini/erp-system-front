// @ts-nocheck
'use client';
// @ts-nocheck

import { Layout, ConfigProvider, theme } from 'antd';
import { useState, useEffect, Suspense } from 'react';
import AppSider from './AppSider';
import AppHeader from './AppHeader';
import AppContent from './AppContent';
import { useAppTranslations } from '@/hooks/use-app-translations';
import Loading from '@/components/loading';
import LoginPage from '@/app/[locale]/(auth)/login/page';

const { darkAlgorithm, defaultAlgorithm } = theme;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { darkmode, dir } = useAppTranslations();
  const isMobile =
    typeof window !== 'undefined' ? window.innerWidth < 992 : true;

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true); // فقط در حافظه React

  useEffect(() => setReady(true), []);

  // اگر Layout هنوز آماده نیست
  if (!ready) {
    return (
      <ConfigProvider
        direction={dir}
        theme={{
          algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
          token: { colorPrimary: '#2563eb', borderRadius: 6 },
        }}
      >
        <Loading />
      </ConfigProvider>
    );
  }

  // اگر کاربر وارد نشده، فرم Login نمایش داده شود
  if (!isLoggedIn) {
    return (
      <ConfigProvider
        direction={dir}
        theme={{
          algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
          token: { colorPrimary: '#2563eb', borderRadius: 6 },
        }}
      >
        <LoginPage onLogin={() => setIsLoggedIn(true)} />
      </ConfigProvider>
    );
  }

  // بعد از ورود، Layout اصلی نمایش داده شود
  return (
    <ConfigProvider
      direction={dir}
      theme={{
        algorithm: darkmode ? darkAlgorithm : defaultAlgorithm,
        token: { colorPrimary: '#2563eb', borderRadius: 6 },
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        {!isMobile && <AppSider collapsed={collapsed} />}

        <Layout>
          <AppHeader
            collapsed={collapsed}
            isMobile={isMobile}
            onToggle={() =>
              isMobile ? setMobileOpen(true) : setCollapsed(!collapsed)
            }
          />

          <Suspense fallback={<Loading />}>
            <AppContent>{children}</AppContent>
          </Suspense>
        </Layout>

        {isMobile && (
          <AppSider
            mobile
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
          />
        )}
      </Layout>
    </ConfigProvider>
  );
}