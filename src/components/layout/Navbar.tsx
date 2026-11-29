'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import LoginModal from '@/components/common/LoginModal';
import ConsultationModal from '@/components/common/ConsultationModal';
import VastuAuditModal from '@/components/common/VastuAuditModal';
import { useToast } from '@/context/ToastContext';
import { useCredits } from '@/context/CreditsContext';
import {
  ALL_STATES,
  ALL_CITIES,
  getStateForCity,
  getCitiesForState,
} from '@/data/locations';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

export interface NavbarProps {
  showPanorama?: boolean;
  showSearchBar?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  activeNav?: 'home' | 'explore' | 'about' | 'consult' | 'admin' | string;
}

export default function Navbar({
  showPanorama = true,
  showSearchBar = true,
  breadcrumbs,
  activeNav,
}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { showToast } = useToast();
  const { credits, addCredits } = useCredits();

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isConsultOpen, setIsConsultOpen] = useState(false);
  const [isCreditsOpen, setIsCreditsOpen] = useState(false);
  const [isVastuModalOpen, setIsVastuModalOpen] = useState(false);
  const [vastuModalTab, setVastuModalTab] = useState<'audit' | 'how-it-works' | 'scoring' | 'sample-report'>('audit');
  const [userProfile, setUserProfile] = useState<{ role: string; name: string } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search State with bidirectional City <-> State auto-linking
  const [selectedState, setSelectedState] = useState('Maharashtra');
  const [selectedCity, setSelectedCity] = useState('Mumbai');
  const [searchQuery, setSearchQuery] = useState('');
  const [isStateOpen, setIsStateOpen] = useState(false);
  const [isCityOpen, setIsCityOpen] = useState(false);

  const openVastuModal = (tab: 'audit' | 'how-it-works' | 'scoring' | 'sample-report' = 'audit') => {
    setVastuModalTab(tab);
    setIsVastuModalOpen(true);
    setIsStateOpen(false);
    setIsCityOpen(false);
  };

  // When state is selected, pick first city of that state
  const handleStateSelect = (st: string) => {
    setSelectedState(st);
    setIsStateOpen(false);
    const citiesInState = getCitiesForState(st);
    if (citiesInState && citiesInState.length > 0) {
      setSelectedCity(citiesInState[0]);
    }
    showToast(`State: ${st} • City updated to ${citiesInState[0]}`);
  };

  // When city is selected, automatically update state!
  const handleCitySelect = (ct: string) => {
    setSelectedCity(ct);
    setIsCityOpen(false);
    const autoState = getStateForCity(ct);
    if (autoState) {
      setSelectedState(autoState);
      showToast(`Selected City: ${ct} → Auto-set State: ${autoState}`);
    } else {
      showToast(`Selected City: ${ct}`);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Filtering verified homes in ${selectedCity}, ${selectedState}...`);
    const params = new URLSearchParams();
    if (selectedState) params.set('state', selectedState);
    if (selectedCity) params.set('city', selectedCity);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    router.push(`/properties?${params.toString()}`);
  };

  // Determine current active navigation link
  const isHomeActive = activeNav === 'home' || pathname === '/';
  const isExploreActive = activeNav === 'explore' || pathname.startsWith('/properties');
  const isAboutActive = activeNav === 'about' || pathname === '/about';
  const isAdminActive = activeNav === 'admin' || pathname.startsWith('/admin');

  return (
    <>
      <header className="w-full relative pt-3 px-3 sm:px-6 lg:px-8 max-w-7xl xl:max-w-screen-2xl 2xl:max-w-[1720px] mx-auto select-none z-30">
        <div className="w-full bg-[#fcf8f2] rounded-3xl border border-[#e8dac8] shadow-sm relative overflow-visible">
          {/* Top Nav Line */}
          <div className="px-5 sm:px-8 py-3.5 flex items-center justify-between relative z-20">
            {/* Logo Branding */}
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <div
                className="w-9 h-9 rounded-xl bg-[#faf2e6] border border-[#eedecb] flex items-center justify-center text-[#7a3e1e] group-hover:scale-105 transition-transform shadow-2xs shrink-0"
                style={{ width: '36px', height: '36px', minWidth: '36px', minHeight: '36px' }}
              >
                <svg
                  className="w-5 h-5 text-[#7a3e1e]"
                  width="20"
                  height="20"
                  style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  viewBox="0 0 48 48"
                >
                  <path d="M6 22L24 8L42 22V40H6V22Z"></path>
                  <path d="M24 16V22"></path>
                  <path d="M21 19H27"></path>
                  <path d="M19 40V27H29V40"></path>
                </svg>
              </div>
              <div>
                <div className="flex items-center">
                  <span className="text-xl sm:text-2xl font-bold tracking-tight text-[#4a240c] font-serif">
                    PragyaaProp.com
                  </span>
                  <span className="text-[11px] font-bold text-[#4a240c] align-super ml-0.5">®</span>
                </div>
                <span className="block text-[11px] font-medium tracking-wide text-[#7d685c] -mt-0.5 font-sans">
                  Vastu-Verified Real Estate
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-6 text-sm font-semibold text-[#302722]">
              {/* Home */}
              <Link
                href="/"
                className={`py-1 transition-colors hover:text-[#5d2809] ${
                  isHomeActive ? 'text-[#5d2809] font-bold border-b-2 border-[#5d2809]' : ''
                }`}
              >
                Home
              </Link>

              {/* Explore Properties */}
              <Link
                href="/properties"
                className={`py-1 transition-colors hover:text-[#5d2809] flex items-center gap-1.5 ${
                  isExploreActive ? 'text-[#5d2809] font-bold border-b-2 border-[#5d2809]' : ''
                }`}
              >
                <span className="material-symbols-outlined text-base text-[#7a3e1e]">explore</span>
                <span>Explore Properties</span>
              </Link>

              {/* Vastu Audit Modal Launcher */}
              <button
                type="button"
                onClick={() => openVastuModal('audit')}
                className="py-1 transition-colors hover:text-[#5d2809] flex items-center gap-1 cursor-pointer font-semibold"
              >
                <span>Vastu Audit</span>
                <span className="material-symbols-outlined text-sm text-[#7a3e1e]">tune</span>
              </button>

              {/* How It Works Modal Launcher */}
              <button
                type="button"
                onClick={() => openVastuModal('how-it-works')}
                className="py-1 transition-colors hover:text-[#5d2809] flex items-center gap-1 cursor-pointer font-semibold"
              >
                <span>How It Works</span>
                <span className="material-symbols-outlined text-sm text-[#7a3e1e]">menu_book</span>
              </button>

              {/* Consult an Expert */}
              <button
                type="button"
                onClick={() => setIsConsultOpen(true)}
                className="py-1 transition-colors hover:text-[#5d2809] cursor-pointer font-semibold flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm text-[#7a3e1e]">support_agent</span>
                <span>Consult an Expert</span>
              </button>

              {/* About Us */}
              <Link
                href="/about"
                className={`py-1 transition-colors hover:text-[#5d2809] ${
                  isAboutActive ? 'text-[#5d2809] font-bold border-b-2 border-[#5d2809]' : ''
                }`}
              >
                About Us
              </Link>

              {/* Admin */}
              <Link
                href="/admin"
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  isAdminActive
                    ? 'bg-[#4a240c] text-white'
                    : 'bg-[#fff1dc] text-[#5d2809] hover:bg-[#ffdea7] border border-[#ecd2b4]'
                }`}
                title="Admin Inventory Governance"
              >
                <span className="material-symbols-outlined text-xs">admin_panel_settings</span>
                <span>Admin</span>
              </Link>
            </nav>

            {/* Right Action Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Demo Credits Badge with Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsCreditsOpen(!isCreditsOpen)}
                  className="bg-[#f5ede1] hover:bg-[#eedec8] border border-[#d8c3ad] text-[#5d2809] px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition shadow-2xs cursor-pointer active:scale-95"
                  title="Click to view & add demo credits"
                >
                  <span className="text-sm">🪙</span>
                  <span>{credits}</span>
                  <span className="hidden sm:inline">Credits</span>
                  <span className="material-symbols-outlined text-xs">expand_more</span>
                </button>

                {isCreditsOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-64 bg-white border border-[#dfceba] rounded-2xl shadow-2xl p-3.5 space-y-2.5 animate-in fade-in zoom-in-95 duration-150 z-50"
                  >
                    <div className="flex items-center justify-between border-b border-[#f0e3d3] pb-2">
                      <span className="text-xs font-bold font-serif text-[#4a240c]">Vastu Report Credits</span>
                      <span className="text-[11px] font-bold bg-[#ffdea7] text-[#5d2809] px-2 py-0.5 rounded-full">
                        {credits} Available
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-tight">
                      1 credit unlocks 1 full certified 16-zone Vastu diagram & PDF audit report.
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          addCredits(5, 'Demo Top-up');
                          setIsCreditsOpen(false);
                        }}
                        className="bg-[#f8f1e7] hover:bg-[#ebdcc8] text-[#5d2809] py-1.5 px-2 rounded-lg text-xs font-bold transition text-center cursor-pointer border border-[#e4d3c0]"
                      >
                        +5 Demo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          addCredits(10, 'Demo Top-up');
                          setIsCreditsOpen(false);
                        }}
                        className="bg-[#7a3e1e] hover:bg-[#5d2809] text-white py-1.5 px-2 rounded-lg text-xs font-bold transition text-center cursor-pointer"
                      >
                        +10 Demo
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Direct Phone Link */}
              <a
                href="tel:+919820016800"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5d2809] hover:text-[#7a3e1e] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">call</span>
                <span className="hidden xl:inline">Contact</span>
              </a>

              {/* User Profile or Login CTA */}
              {userProfile ? (
                <div className="flex items-center gap-1.5 bg-[#ffdea7]/40 border border-[#dfceba] px-3 py-1.5 rounded-xl text-xs font-bold text-[#5d2809]">
                  <span className="material-symbols-outlined text-sm">verified_user</span>
                  <span className="truncate max-w-[120px]">{userProfile.name}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLoginOpen(true)}
                  className="bg-[#7a3e1e] hover:bg-[#5d2809] text-white px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all duration-150 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm sm:text-base">person</span>
                  <span>Login</span>
                </button>
              )}

              {/* Mobile Menu Toggle Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-[#4a240c] hover:bg-[#faf6ee] rounded-xl border border-[#ecd9c6] transition cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                <span className="material-symbols-outlined text-xl">
                  {mobileMenuOpen ? 'close' : 'menu'}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Dropdown Nav Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden px-4 sm:px-6 py-4 bg-[#fcfaf6] border-t border-[#ecd9c6] space-y-2 text-sm font-semibold animate-in fade-in duration-150">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-xl transition ${
                  isHomeActive ? 'bg-[#faf6ee] text-[#4a240c] font-bold' : 'text-[#53433c] hover:bg-[#faf6ee]'
                }`}
              >
                Home
              </Link>
              <Link
                href="/properties"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-xl transition ${
                  isExploreActive ? 'bg-[#7a3e1e] text-white font-bold' : 'text-[#53433c] hover:bg-[#faf6ee]'
                }`}
              >
                Explore Properties
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openVastuModal('audit');
                }}
                className="block text-left w-full px-3 py-2 rounded-xl hover:bg-[#faf6ee] font-semibold flex items-center justify-between text-[#53433c]"
              >
                <span>🧭 Vastu Audit (16-Zone Guide)</span>
                <span className="text-[10px] bg-[#fdcd75]/40 text-[#785503] px-2 py-0.5 rounded font-bold">Interactive</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openVastuModal('how-it-works');
                }}
                className="block text-left w-full px-3 py-2 rounded-xl hover:bg-[#faf6ee] font-semibold flex items-center justify-between text-[#53433c]"
              >
                <span>📐 How It Works (4-Step Workflow)</span>
                <span className="text-[10px] bg-[#fdcd75]/40 text-[#785503] px-2 py-0.5 rounded font-bold">Interactive</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsConsultOpen(true);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-[#53433c] hover:bg-[#faf6ee] flex items-center gap-1.5 font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-base text-[#7a3e1e]">support_agent</span>
                <span>Request Consultation</span>
              </button>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-xl transition ${
                  isAboutActive ? 'bg-[#faf6ee] text-[#4a240c] font-bold' : 'text-[#53433c] hover:bg-[#faf6ee]'
                }`}
              >
                About Us
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl bg-[#fff1dc] text-[#5d2809] font-bold text-xs border border-[#ecd2b4]"
              >
                ⚙️ Admin Inventory Portal
              </Link>
              <div className="pt-2 border-t border-[#ecd9c6] flex items-center justify-between">
                <span className="text-xs font-bold text-[#5d2809]">🪙 Demo Credits: {credits}</span>
                <button
                  type="button"
                  onClick={() => addCredits(5, 'Mobile Top-up')}
                  className="bg-[#7a3e1e] text-white text-xs px-2.5 py-1 rounded-lg font-bold cursor-pointer"
                >
                  +5 Credits
                </button>
              </div>
            </div>
          )}

          {/* Illustrated Panorama Middle Band */}
          {showPanorama && (
            <div
              className="relative w-full h-24 sm:h-28 overflow-hidden select-none bg-gradient-to-r from-[#fcf7ee] via-[#faefe1] to-[#fcf7ee] flex items-center justify-between px-4 sm:px-8 border-t border-[#eedfc9] z-0"
            >
              {/* Temple Silhouette Illustration (Left) */}
              <div className="w-1/3 max-w-[260px] h-full relative overflow-hidden flex items-end pointer-events-none">
                <div className="w-full h-full relative overflow-hidden">
                  <img
                    alt="Vedic Temple Illustration"
                    className="absolute left-0 top-0 h-[210%] w-auto max-w-none object-cover object-left-top"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCqiRGDbJ-39ymjRxTyncMkaH3NFHlSJzs98s-9_aARjLylUlhRyn5dZSLVj_gE3RE2dAZESXQSaeqLud7l78YOjakWIHZ6qg51yGsLS_NRBbmHI4EC2bkCg1wffneL95Hli5bOVK-nqZSniTl2-r14wWbvB18rkKYvhgia3umLGRDmhNzzEpYB0KTtLlG6h3_Unu2ARmLr9y0HBH-KvqeabUVm4K8Fzox-HB7mKlqZj_SOFWA7cwyP4g"
                  />
                </div>
              </div>

              {/* Soft Warm Golden Rolling Sand Dunes Background (Center) */}
              <div className="flex-1 h-full flex items-center justify-center pointer-events-none px-2 sm:px-6">
                <svg
                  className="w-full h-full max-h-20 text-[#edd8bf]"
                  fill="currentColor"
                  preserveAspectRatio="none"
                  viewBox="0 0 900 120"
                >
                  <path
                    d="M0,100 C150,90 220,50 350,60 C480,70 540,40 680,50 C800,60 850,90 900,100 L900,120 L0,120 Z"
                    opacity="0.5"
                  ></path>
                  <path
                    d="M0,110 C180,85 280,65 420,75 C560,85 620,55 760,70 C840,80 880,100 900,110 L900,120 L0,120 Z"
                    opacity="0.8"
                  ></path>
                </svg>
              </div>

              {/* Compass Rose & Architectural Grid (Right) */}
              <div className="w-1/3 max-w-[260px] h-full relative overflow-hidden flex items-center justify-end pointer-events-none">
                <img
                  alt="Vastu Compass Geometry"
                  className="h-[180%] w-auto max-w-none object-contain opacity-80"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDSBtL4nPwCpo5P272oO9el6CI5ZNbobnQfxWccqf1IC9rkj4Zea1EYHFpruPd8l-8gz4MplCg_SaGMzWUvoONIS72ySywR-n2F752VFVyDdF8d1W-ycWMpk6brywKXw31wUpI6KBdlv99g0VRlyQ0bYpg6Baeq27ZdwyNuQ_Yobr_g0aMHg0Q8EsekHjapG4XIGQMkGwNB30kGyvLAQ5tT-BThme_xN4mQHWEvbw_IYVy3dyohXAuagA"
                />
              </div>
            </div>
          )}

          {/* Modular Search Strip */}
          {showSearchBar && (
            <div
              className="p-3 sm:p-4 bg-[#fbf9f5] relative border-t border-[#eedfc9] z-10"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
              >
                {/* State Selector Dropdown */}
                <div className="md:col-span-3 relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsStateOpen(!isStateOpen);
                      setIsCityOpen(false);
                    }}
                    className="w-full bg-[#fbf8f3] hover:bg-white border border-[#dfceba] rounded-xl px-4 py-2.5 text-left flex items-center justify-between shadow-xs transition-colors focus:ring-2 focus:ring-[#7a3e1e] focus:outline-none cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <span className="material-symbols-outlined text-[#7a3e1e] text-xl shrink-0">
                        location_on
                      </span>
                      <div className="truncate">
                        <span className="block text-[10px] uppercase font-bold text-[#86736b] tracking-wider leading-none">
                          Select State
                        </span>
                        <span className="block text-sm font-bold text-[#4a240c] truncate leading-tight mt-0.5">
                          {selectedState}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[#7a3e1e] text-lg transition-transform duration-200 ${
                        isStateOpen ? 'rotate-180' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>

                  {/* State Dropdown Menu */}
                  {isStateOpen && (
                    <div
                      className="absolute top-full left-0 mt-1.5 w-full bg-white border border-[#dfceba] rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 animate-in fade-in zoom-in-95 duration-100 z-50"
                    >
                      {ALL_STATES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStateSelect(st)}
                          className="w-full px-4 py-2 text-left text-sm text-stone-800 hover:bg-[#ffdea7]/30 hover:text-[#5d2809] font-medium flex items-center justify-between cursor-pointer"
                        >
                          <span>{st}</span>
                          {selectedState === st && (
                            <span className="text-xs text-[#5d2809] font-bold">✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* City Selector Dropdown (Auto-links State) */}
                <div className="md:col-span-3 relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCityOpen(!isCityOpen);
                      setIsStateOpen(false);
                    }}
                    className="w-full bg-[#fbf8f3] hover:bg-white border border-[#dfceba] rounded-xl px-4 py-2.5 text-left flex items-center justify-between shadow-xs transition-colors focus:ring-2 focus:ring-[#7a3e1e] focus:outline-none cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <span className="material-symbols-outlined text-[#7a3e1e] text-xl shrink-0">
                        apartment
                      </span>
                      <div className="truncate">
                        <span className="block text-[10px] uppercase font-bold text-[#86736b] tracking-wider leading-none">
                          Select City (Auto-links State)
                        </span>
                        <span className="block text-sm font-bold text-[#4a240c] truncate leading-tight mt-0.5">
                          {selectedCity}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[#7a3e1e] text-lg transition-transform duration-200 ${
                        isCityOpen ? 'rotate-180' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>

                  {/* City Dropdown Menu */}
                  {isCityOpen && (
                    <div
                      className="absolute top-full left-0 mt-1.5 w-full bg-white border border-[#dfceba] rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 animate-in fade-in zoom-in-95 duration-100 z-50"
                    >
                      {(getCitiesForState(selectedState) || ALL_CITIES).map((ct) => (
                        <button
                          key={ct}
                          type="button"
                          onClick={() => handleCitySelect(ct)}
                          className="w-full px-4 py-2 text-left text-sm text-stone-800 hover:bg-[#ffdea7]/30 hover:text-[#5d2809] font-medium flex items-center justify-between cursor-pointer"
                        >
                          <span>{ct}</span>
                          {selectedCity === ct && (
                            <span className="text-xs text-[#5d2809] font-bold">✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Search Query Input */}
                <div className="md:col-span-4 bg-[#fbf8f3] hover:bg-white focus-within:bg-white border border-[#dfceba] rounded-xl px-4 py-2 flex items-center gap-2.5 shadow-xs transition-colors focus-within:ring-2 focus-within:ring-[#7a3e1e]">
                  <span className="material-symbols-outlined text-[#7a3e1e] text-xl shrink-0">
                    search
                  </span>
                  <div className="w-full">
                    <span className="block text-[10px] uppercase font-bold text-[#86736b] tracking-wider leading-none">
                      Search Locality, Project, or BHK
                    </span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g. Bandra West, 3 BHK North Facing..."
                      className="w-full bg-transparent text-sm font-semibold text-[#4a240c] placeholder:text-stone-400 focus:outline-none leading-tight mt-0.5"
                    />
                  </div>
                </div>

                {/* Submit Search CTA */}
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full bg-[#7a3e1e] hover:bg-[#5d2809] text-white py-3 px-4 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95"
                  >
                    <span>Search</span>
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Optional Custom Breadcrumbs Strip */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="mt-2 px-4 sm:px-6 py-2 bg-[#faf6ee] rounded-xl border border-[#ecd9c6] flex items-center gap-1.5 text-xs text-[#86736b] overflow-x-auto whitespace-nowrap scrollbar-none">
            {breadcrumbs.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-[#dfceba]">/</span>}
                {item.href ? (
                  <Link href={item.href} className="hover:text-[#4a240c] transition-colors">
                    {item.label}
                  </Link>
                ) : (
                  <span className={item.active ? 'font-bold text-[#4a240c]' : 'text-[#86736b]'}>
                    {item.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* Consultation Modal */}
      <ConsultationModal
        isOpen={isConsultOpen}
        onClose={() => setIsConsultOpen(false)}
      />

      {/* Vastu Audit & Methodology Modal */}
      <VastuAuditModal
        isOpen={isVastuModalOpen}
        onClose={() => setIsVastuModalOpen(false)}
        initialTab={vastuModalTab}
      />

      {/* Demo Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={(role, name) => setUserProfile({ role, name })}
      />
    </>
  );
}
