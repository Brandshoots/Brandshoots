import React, { useState, useEffect } from 'react';
import { User, signOut } from 'firebase/auth';
import { firebaseAuth } from '../../lib/firebase';
import { AdminUserSession } from './AdminAuthGuard';
import {
  ExternalLink,
  LogOut,
  User as UserIcon,
  Home,
  Film,
  BarChart3,
  Menu,
  X,
  Undo2,
  Settings2,
  Compass,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { HeroSectionCMS } from './HeroSectionCMS';
import { HeroReelsCMS } from './HeroReelsCMS';
import { MetricsCMS } from './MetricsCMS';
import { WhatWeDoCMS } from './WhatWeDoCMS';
import { AnnouncementsCMS } from './AnnouncementsCMS';
import { ClienteleCMS } from './ClienteleCMS';
import { TestimonialsCMS } from './TestimonialsCMS';
import { PortfolioCMS } from './PortfolioCMS';
import { ResultsCMS } from './ResultsCMS';
import { AboutPageCMS } from './AboutPageCMS';
import { LeadershipCMS } from './LeadershipCMS';
import { ContactCMS } from './ContactCMS';
import { GlobalSettingsCMS } from './GlobalSettingsCMS';
import { canUndo, getLastActionDescription, undoLastAction } from '../../lib/cms/cmsHistory';
import { CMSSyncStatus, subscribeCMSSyncStatus } from '../../lib/cms/cmsService';

interface AdminDashboardProps {
  user: User | AdminUserSession;
}

type MainSection = 'home' | 'portfolio' | 'results' | 'about' | 'settings';
type SettingsSubSection = 'contact' | 'global';
type HomeSubSection =
  | 'hero'
  | 'hero-reels'
  | 'metrics'
  | 'whatwedo'
  | 'announcements'
  | 'clientele'
  | 'testimonials'
  | 'leadership';

const HOME_TABS: { id: HomeSubSection; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'hero-reels', label: 'Reels' },
  { id: 'metrics', label: 'Metrics' },
  { id: 'whatwedo', label: 'Services' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'clientele', label: 'Clients' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'leadership', label: 'Founder Note' },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  // Navigation State
  const [activeMain, setActiveMain] = useState<MainSection>('home');
  const [activeHomeSub, setActiveHomeSub] = useState<HomeSubSection>('hero');
  const [activeSettingsSub, setActiveSettingsSub] = useState<SettingsSubSection>('global');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Undo & Flash Notification State
  const [canUndoState, setCanUndoState] = useState<boolean>(() => canUndo());
  const [lastActionDesc, setLastActionDesc] = useState<string | null>(() => getLastActionDescription());
  const [flashMessage, setFlashMessage] = useState<{
    message: string;
    type: 'action' | 'undo' | 'info';
    id: number;
  } | null>(null);
  const [syncStatus, setSyncStatus] = useState<CMSSyncStatus>({
    connected: true,
    operationState: 'idle',
    lastSyncedAt: null,
    lastError: null,
  });

  useEffect(() => {
    const unsubscribeSync = subscribeCMSSyncStatus(setSyncStatus);
    // Listen to history updates to enable/disable Undo button
    const handleHistoryChange = () => {
      setCanUndoState(canUndo());
      setLastActionDesc(getLastActionDescription());
    };

    // Listen to flash notifications ("flash text then gone")
    let flashTimer: any = null;
    const handleNavFlash = (e: any) => {
      if (e?.detail?.message) {
        setFlashMessage({
          message: e.detail.message,
          type: e.detail.type || 'action',
          id: Date.now(),
        });
        if (flashTimer) clearTimeout(flashTimer);
        flashTimer = setTimeout(() => {
          setFlashMessage(null);
        }, 3800);
      }
    };

    window.addEventListener('brandshoots_cms_history_change', handleHistoryChange);
    window.addEventListener('brandshoots_nav_flash', handleNavFlash);

    return () => {
      unsubscribeSync();
      window.removeEventListener('brandshoots_cms_history_change', handleHistoryChange);
      window.removeEventListener('brandshoots_nav_flash', handleNavFlash);
      if (flashTimer) clearTimeout(flashTimer);
    };
  }, []);

  const handleUndoClick = async () => {
    if (!canUndoState) return;
    await undoLastAction();
  };

  const handleLogout = async () => {
    try {
      await signOut(firebaseAuth);
    } catch {
      // ignore
    }
    localStorage.removeItem('bs_admin_auth_fallback');
    window.dispatchEvent(new Event('bs-auth-change'));
  };

  // User display name
  const displayName =
    user.displayName ||
    (user.email ? user.email.split('@')[0] : 'Admin');

  return (
    <div className="relative w-full min-h-screen bg-[#04060A] text-white flex flex-col selection:bg-[#008CFF] selection:text-white">
      {/* Background Volumetric Glow & Ambient Grid */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-[600px] h-[600px] bg-radial from-[#008CFF]/10 via-transparent to-transparent blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:3.5rem_3.5rem]" />
      </div>

      {/* =================================================================== */}
      {/* 1. TOP NAVIGATION BAR                                               */}
      {/* Contains: Logo, Flash Bar, Undo, Logged Time, Name, Live Site, Logout */}
      {/* =================================================================== */}
      <header className="relative z-30 w-full px-4 sm:px-8 py-3.5 bg-[#04060A]/90 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-3">
        {/* Left: Mobile Toggle & Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <Link to="/admin" className="flex items-center gap-2.5 group">
            <img
              src="/Logo Official.svg"
              alt="BrandShoots"
              className="h-7 sm:h-8 w-auto object-contain transition-opacity group-hover:opacity-80"
            />
            <div className="flex items-center gap-1 font-display font-black text-base sm:text-lg tracking-wider">
              <span className="text-[#008CFF]">BRAND</span>
              <span className="text-white">SHOOTS</span>
            </div>
          </Link>
        </div>

        {/* Center: Genuine Database Sync Status & Flash Notification */}
        <div className="flex-1 flex items-center justify-center px-2 sm:px-4 min-w-0 max-w-xl mx-auto overflow-hidden">
          {flashMessage ? (
            <div
              key={flashMessage.id}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border backdrop-blur-md text-xs font-mono transition-all duration-300 shadow-lg min-w-0 max-w-full shrink-0 ${
                flashMessage.type === 'undo'
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
              }`}
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    flashMessage.type === 'undo' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
              </span>
              <span className="truncate min-w-0 max-w-[200px] sm:max-w-[340px] font-semibold text-white">
                {flashMessage.message}
              </span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-white/10 text-white/80 shrink-0">
                {flashMessage.type === 'undo' ? 'Restored' : 'Published'}
              </span>
            </div>
          ) : (
            <div
              className={`hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-mono ${
                !syncStatus.connected || syncStatus.operationState === 'error'
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : syncStatus.operationState === 'saving'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                    : 'bg-white/[0.03] border-white/10 text-white/65'
              }`}
              title={syncStatus.lastError || undefined}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  !syncStatus.connected || syncStatus.operationState === 'error'
                    ? 'bg-red-400'
                    : syncStatus.operationState === 'saving'
                      ? 'bg-amber-400 animate-pulse'
                      : 'bg-emerald-400'
                }`}
              />
              <span>
                {!syncStatus.connected
                  ? 'Database Offline'
                  : syncStatus.operationState === 'error'
                    ? 'Sync Failed'
                    : syncStatus.operationState === 'saving'
                      ? 'Saving to Database…'
                      : syncStatus.lastSyncedAt
                        ? `Published · ${new Date(syncStatus.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
                        : 'Database Connected'}
              </span>
            </div>
          )}
        </div>

        {/* Right: Undo, Logged Time, Name, Live Site (_blank), Logout */}
        <div className="flex items-center gap-2 sm:gap-3.5 font-mono text-xs shrink-0">
          {/* Undo Button in Nav Bar */}
          <button
            type="button"
            onClick={handleUndoClick}
            disabled={!canUndoState}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
              canUndoState
                ? 'bg-white/10 hover:bg-white text-white hover:text-black border-white/20 cursor-pointer'
                : 'bg-white/[0.02] border-white/5 text-white/30 cursor-not-allowed opacity-60'
            }`}
            title={canUndoState ? `Undo: ${lastActionDesc || 'last change'}` : 'No actions to undo'}
            aria-label="Undo CMS change"
          >
            <Undo2 className="w-3.5 h-3.5 text-current" />
            <span>Undo</span>
          </button>

          {/* User Name */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-white/80">
            <UserIcon className="w-3.5 h-3.5 text-white/70" />
            <span className="font-semibold text-xs capitalize truncate max-w-[120px]">
              {displayName}
            </span>
          </div>

          {/* Live Site Link (_blank) */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] text-white/85 hover:border-[#1497F5] hover:text-white transition-colors"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/10 text-white/60 hover:border-red-500/30 hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* =================================================================== */}
      {/* 2. BODY LAYOUT (RESPONSIVE SIDEBAR + MAIN CONTENT AREA)             */}
      {/* =================================================================== */}
      <div className="relative z-20 flex-1 flex w-full">
        {/* Mobile Backdrop Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-30 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* ================================================================= */}
        {/* RESPONSIVE LEFT SIDEBAR MENU                                      */}
        {/* ================================================================= */}
        <aside
          className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-80 bg-[#06080E]/95 lg:bg-[#06080E]/70 backdrop-blur-2xl border-r border-white/10 flex flex-col p-5 sm:p-6 transition-transform duration-300 ease-in-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Mobile Sidebar Header */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10 lg:hidden">
            <span className="font-mono text-sm uppercase tracking-wider text-white/70 font-semibold">
              Admin Navigation
            </span>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-white/80 hover:text-white"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
            {[
              { id: 'home' as const, label: 'Home Page', icon: Home },
              { id: 'portfolio' as const, label: 'Portfolio', icon: Film },
              { id: 'results' as const, label: 'Results', icon: BarChart3 },
              { id: 'about' as const, label: 'About Page', icon: Compass },
              { id: 'settings' as const, label: 'Contact & Settings', icon: Settings2 },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeMain === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveMain(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1497F5] text-white font-semibold'
                      : 'text-white/75 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="font-sans text-sm font-semibold tracking-wide">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer Info */}
          <div className="pt-4 border-t border-white/10 text-xs font-mono text-white/45">
            <span className="text-white/80 font-semibold block">BrandShoots CMS</span>
          </div>
        </aside>

        {/* ================================================================= */}
        {/* 3. MAIN CONTENT WORKSPACE                                         */}
        {/* ================================================================= */}
        <main className="flex-1 p-6 sm:p-8 md:p-10 flex flex-col w-full max-w-[1700px] mx-auto overflow-y-auto">
          {activeMain === 'home' && (
            <div className="mb-6 border-b border-white/10 pb-4">
              <div className="flex flex-wrap gap-2">
                {HOME_TABS.map((tab) => {
                  const isSubActive = activeHomeSub === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveHomeSub(tab.id)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                        isSubActive
                          ? 'bg-[#1497F5] text-white'
                          : 'bg-white/[0.04] text-white/65 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeMain === 'settings' && (
            <div className="mb-6 border-b border-white/10 pb-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSettingsSub('global')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                    activeSettingsSub === 'global'
                      ? 'bg-[#1497F5] text-white'
                      : 'bg-white/[0.04] text-white/65 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  Global & Media Settings
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSettingsSub('contact')}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                    activeSettingsSub === 'contact'
                      ? 'bg-[#1497F5] text-white'
                      : 'bg-white/[0.04] text-white/65 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  Contact Page
                </button>
              </div>
            </div>
          )}

          {activeMain === 'home' && activeHomeSub === 'hero' ? (
            <HeroSectionCMS />
          ) : activeMain === 'home' && activeHomeSub === 'hero-reels' ? (
            <HeroReelsCMS />
          ) : activeMain === 'home' && activeHomeSub === 'metrics' ? (
            <MetricsCMS />
          ) : activeMain === 'home' && activeHomeSub === 'whatwedo' ? (
            <WhatWeDoCMS />
          ) : activeMain === 'home' && activeHomeSub === 'announcements' ? (
            <AnnouncementsCMS />
          ) : activeMain === 'home' && activeHomeSub === 'clientele' ? (
            <ClienteleCMS />
          ) : activeMain === 'home' && activeHomeSub === 'testimonials' ? (
            <TestimonialsCMS />
          ) : activeMain === 'home' && activeHomeSub === 'leadership' ? (
            <LeadershipCMS />
          ) : activeMain === 'portfolio' ? (
            <PortfolioCMS />
          ) : activeMain === 'results' ? (
            <ResultsCMS />
          ) : activeMain === 'about' ? (
            <AboutPageCMS />
          ) : activeSettingsSub === 'contact' ? (
            <ContactCMS />
          ) : (
            <GlobalSettingsCMS />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
