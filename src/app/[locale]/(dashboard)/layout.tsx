// @ts-nocheck

import type { ReactNode } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { TabProvider } from "@/components/providers/TabProvider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <TabProvider>
      <AppLayout>{children}</AppLayout>
    </TabProvider>
  );
}
