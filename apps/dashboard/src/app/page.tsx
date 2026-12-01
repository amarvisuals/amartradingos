"use client";

import React, { useState } from "react";
import { Sidebar, NavTab } from "@/components/Sidebar";
import { TopStatusBar } from "@/components/TopStatusBar";

import { DashboardView } from "@/components/views/DashboardView";
import { AccountsView } from "@/components/views/AccountsView";
import { RiskGuardianView } from "@/components/views/RiskGuardianView";
import { TradeJournalView } from "@/components/views/TradeJournalView";
import { TradeAnalyticsView } from "@/components/views/TradeAnalyticsView";
import { StrategyLabView } from "@/components/views/StrategyLabView";
import { BacktestingView } from "@/components/views/BacktestingView";
import { PayoutManagerView } from "@/components/views/PayoutManagerView";
import { SettingsView } from "@/components/views/SettingsView";

// Secondary Modules
import { PropJourneyView } from "@/components/views/PropJourneyView";
import { FleetCommandView } from "@/components/views/FleetCommandView";
import { TaxManagerView } from "@/components/views/TaxManagerView";
import { MT5SyncView } from "@/components/views/MT5SyncView";
import { PropFirmHubView } from "@/components/views/PropFirmHubView";

export default function HomePage() {
  const [currentTab, setCurrentTab] = useState<NavTab>("dashboard");
  const [unreadCount, setUnreadCount] = useState(3);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (currentTab) {
      case "dashboard":
        return <DashboardView onNavigate={setCurrentTab} />;
      case "accounts":
        return <AccountsView />;
      case "risk":
        return <RiskGuardianView />;
      case "journal":
        return <TradeJournalView />;
      case "analytics":
        return <TradeAnalyticsView />;
      case "strategies":
        return <StrategyLabView />;
      case "backtesting":
        return <BacktestingView />;
      case "payouts":
        return <PayoutManagerView />;
      case "settings":
        return <SettingsView />;
      case "journey":
        return <PropJourneyView />;
      case "fleet":
        return <FleetCommandView />;
      case "tax":
        return <TaxManagerView />;
      case "sync":
        return <MT5SyncView onNavigate={setCurrentTab} />;
      case "offers":
        return <PropFirmHubView />;
      default:
        return <DashboardView onNavigate={setCurrentTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080C14] text-[#F8FAFC] flex">
      {/* Mobile Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          setIsMobileSidebarOpen(false);
        }}
        unreadCount={unreadCount}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 ${
          isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"
        } transition-all duration-300 ease-in-out flex flex-col min-w-0`}
      >
        {/* Top Status Bar */}
        <TopStatusBar
          onSelectTab={setCurrentTab}
          unreadCount={unreadCount}
          isSidebarCollapsed={isSidebarCollapsed}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
        />

        {/* Viewport Container */}
        <main className="flex-1 pt-20 px-4 sm:px-6 pb-12 lg:px-8 lg:pb-16 max-w-[1680px] mx-auto w-full overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
