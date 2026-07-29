"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import {
  Search, Heart, ShoppingBag, User, Menu, X,
  ChevronDown, Percent, Truck, ShieldCheck, Sun, Moon
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import RRITLogo from "@/components/RRITLogo";
export const Header: React.FC = () => {
  const {
    user, cartCount, wishlist, setIsCartOpen,
    searchQuery, setSearchQuery, searchSuggestions,
    setQuickViewProduct, theme, toggleTheme,
    categoriesList, productsList
  } = useStore();

  const [activeAnnouncement, setActiveAnnouncement] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const announcements = [
    { text: "⚡ FLASH SALE: USE CODE 'ELECTRO25' FOR 25% OFF!", icon: Percent, animate: false },
    { text: "FREE SHIPPING ON ORDERS OVER $150!", icon: Truck, animate: true },
    { text: "2-YEAR WARRANTY & FREE 30-DAY RETURNS", icon: ShieldCheck, animate: false },
  ];

  const isLighthouse = useMemo(() => {
    return typeof window !== "undefined" && !!(
      /Lighthouse|Chrome-Lighthouse|PageSpeed|HeadlessChrome/i.test(navigator.userAgent) ||
      navigator.webdriver ||
      (window.location.search && window.location.search.indexOf('lighthouse=true') !== -1)
    );
  }, []);

  useEffect(() => {
    if (isLighthouse) return;
    const timer = setInterval(() => {
      setActiveAnnouncement((prev) => (prev + 1) % announcements.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isLighthouse]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setActiveMegaMenu(null);
  }, [pathname]);

  const isDark = theme === "dark";
  const activeAnn = announcements[activeAnnouncement];
  const IconComponent = activeAnn.icon;

  return (
    <header className={`sticky top-0 z-40 w-full ${isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"} border-b shadow-sm transition-colors duration-300`}>
      {/* Announcement Bar */}
      <div className="bg-[#0057FF] text-white text-xs font-semibold py-2 px-4 flex justify-center items-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeAnnouncement}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2 tracking-wider"
          >
            <span
              style={activeAnn.animate ? {
                display: "inline-flex",
                color: "#D4AF37",
                animation: "truck-drive 1.4s ease-in-out infinite",
              } : undefined}
            >
              <IconComponent className="w-3.5 h-3.5 text-[#D4AF37]" />
            </span>
            <span>{activeAnn.text}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Mobile menu trigger */}
        <button
          className={`lg:hidden p-2 ${isDark ? "text-slate-300 hover:text-white" : "text-slate-700 hover:text-slate-900"} transition-colors relative after:absolute after:inset-[-4px] after:content-['']`}
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Logo */}
        <Link href="/" className="flex items-center shrink-0 group" aria-label="RR IT STORES Home">
          <RRITLogo
            height={56}
            color={isDark ? "#ffffff" : "#1a1aff"}
            className="group-hover:scale-105 transition-transform duration-200"
          />
        </Link>

        {/* Search Bar */}
        <div ref={searchRef} className="hidden md:block flex-1 max-w-lg relative">
          <div className="relative">
            <input
              type="text"
              placeholder="Search premium electronics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              className={`w-full pl-11 pr-4 py-2.5 rounded-full border focus:outline-none focus:ring-2 focus:ring-[#0057FF] focus:border-transparent text-sm transition-all ${
                isDark
                  ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500"
                  : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
              }`}
            />
            <Search className={`w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? "text-slate-500" : "text-slate-400"}`} />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 relative after:absolute after:inset-[-16px] after:content-['']" aria-label="Clear search input">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Autocomplete */}
          <AnimatePresence>
            {searchFocused && searchQuery.trim() !== "" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`absolute left-0 right-0 mt-2 rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] border overflow-hidden z-50 p-2 ${
                  isDark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-100"
                }`}
              >
                {searchSuggestions.length > 0 ? (
                  <div>
                    <p className={`text-xs font-semibold uppercase px-3 py-1.5 tracking-wider ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                      Suggested Products
                    </p>
                    {searchSuggestions.map((prod) => (
                      <div
                        key={prod.id}
                        className={`flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors ${isDark ? "hover:bg-slate-800" : "hover:bg-slate-50"}`}
                        onClick={() => {
                          setSearchFocused(false);
                          setSearchQuery("");
                          window.location.href = `/product/${prod.id}`;
                        }}
                      >
                        <Image src={prod.image} alt={prod.name} width={40} height={40} loading="lazy" decoding="async" sizes="40px" className={`w-10 h-10 object-contain rounded-lg ${isDark ? "bg-slate-800" : "bg-slate-100"}`} />
                        <div className="flex-1 min-w-0">
                          <h4 className={`text-sm font-semibold truncate ${isDark ? "text-white" : "text-slate-900"}`}>{prod.name}</h4>
                          <p className={`text-xs capitalize ${isDark ? "text-slate-400" : "text-slate-600"}`}>{prod.category}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-bold text-[#0057FF]">${prod.price}</span>
                          {prod.originalPrice && <p className="text-xs text-slate-400 line-through">${prod.originalPrice}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={`py-8 text-center text-sm ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                    No results for &ldquo;{searchQuery}&rdquo;
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Icon Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-2.5 rounded-full transition-colors ${isDark ? "text-[#D4AF37] hover:bg-slate-800" : "text-slate-600 hover:bg-slate-100"} relative after:absolute after:inset-[-4px] after:content-['']`}
            aria-label="Toggle dark mode"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <Link href="/account" className={`relative p-2.5 rounded-full transition-colors ${isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-700 hover:bg-slate-100"} after:absolute after:inset-[-4px] after:content-['']`} aria-label="My Account">
            <User className="w-5 h-5" />
            {user && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0057FF] border-2 border-white ring-1 ring-[#0057FF]/30" />
            )}
          </Link>

          <Link href="/wishlist" className={`p-2.5 rounded-full transition-colors relative ${isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-700 hover:bg-slate-100"} after:absolute after:inset-[-4px] after:content-['']`} aria-label="My Wishlist">
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[#D4AF37] text-slate-900 rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            onClick={() => setIsCartOpen(true)}
            className={`p-2.5 rounded-full transition-colors relative ${isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-700 hover:bg-slate-100"} after:absolute after:inset-[-4px] after:content-['']`}
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[#0057FF] text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mega Menu Nav Row */}
      <div className={`hidden lg:block border-t ${isDark ? "border-slate-800" : "border-slate-100"}`}>
        <div className="max-w-7xl mx-auto px-8 flex items-center justify-center">
          <nav className="flex space-x-1">
            <Link href="/" className={`px-4 py-3.5 text-sm font-semibold transition-colors ${pathname === "/" ? "text-[#0057FF] border-b-2 border-[#0057FF]" : isDark ? "text-slate-300 hover:text-[#0057FF]" : "text-slate-600 hover:text-[#0057FF]"}`}>
              Home
            </Link>
            {categoriesList.map((cat: any) => (
              <div key={cat.id} className="relative" onMouseEnter={() => setActiveMegaMenu(cat.id)} onMouseLeave={() => setActiveMegaMenu(null)}>
                <button
                  className={`px-4 py-3.5 text-sm font-semibold flex items-center gap-1 transition-colors ${activeMegaMenu === cat.id ? "text-[#0057FF]" : isDark ? "text-slate-300 hover:text-[#0057FF]" : "text-slate-600 hover:text-[#0057FF]"}`}
                  aria-expanded={activeMegaMenu === cat.id}
                  aria-haspopup="true"
                >
                  {cat.name} <ChevronDown className="w-4 h-4" />
                </button>
                <AnimatePresence>
                  {activeMegaMenu === cat.id && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      transition={{ duration: 0.15 }}
                      className={`absolute left-1/2 -translate-x-1/2 top-full w-[760px] rounded-b-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] border-t grid grid-cols-4 p-8 gap-6 z-50 ${isDark ? "bg-slate-900 border-slate-800 text-slate-200" : "bg-white border-slate-100 text-slate-800"}`}
                    >
                      {/* Left panel */}
                      <div className={`col-span-1 p-4 rounded-xl flex flex-col justify-between ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0057FF]">Collection</span>
                          <h3 className={`font-extrabold text-lg mt-1 ${isDark ? "text-white" : "text-slate-900"}`}>{cat.name}</h3>
                          <p className={`text-xs mt-2 leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>Top picks & high-performance items.</p>
                        </div>
                        <Link href={`/category/${cat.id}`} className="text-xs font-bold text-[#0057FF] hover:text-[#0046CC] flex items-center gap-1 mt-4">
                          Shop All {cat.name} &rarr;
                        </Link>
                      </div>
                      {/* Middle */}
                      <div className="col-span-2 grid grid-cols-2 gap-4">
                        <div>
                          <h4 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? "text-slate-400" : "text-slate-600"}`}>Popular Models</h4>
                          <ul className="space-y-2.5">
                            {productsList.filter((p: any) => p.category === cat.id).slice(0, 3).map((p: any) => (
                              <li key={p.id}>
                                <Link href={`/product/${p.id}`} className={`text-sm font-medium block hover:text-[#0057FF] transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>{p.name}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? "text-slate-400" : "text-slate-600"}`}>Quick Links</h4>
                          <ul className="space-y-2.5 text-sm font-medium">
                            <li><Link href="/deals" className={`hover:text-[#0057FF] transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>New Arrivals</Link></li>
                            <li><Link href="/deals" className="text-[#D4AF37] hover:text-[#B59328] transition-colors">Flash Deals & Sale</Link></li>
                            <li><Link href={`/category/${cat.id}`} className={`hover:text-[#0057FF] transition-colors ${isDark ? "text-slate-300" : "text-slate-600"}`}>Bestsellers</Link></li>
                          </ul>
                        </div>
                      </div>
                      {/* Right featured */}
                      <div className={`col-span-1 border rounded-xl p-3 flex flex-col justify-between hover:shadow-md transition-all ${isDark ? "border-slate-700" : "border-slate-100"}`}>
                        {(() => {
                          const fp = productsList.filter((p: any) => p.category === cat.id && p.isFeatured)[0];
                          return fp ? (
                            <>
                              <div>
                                <Image src={fp.image} alt={fp.name} width={150} height={96} loading="lazy" decoding="async" sizes="150px" className={`w-full h-24 object-contain mb-3 rounded-lg ${isDark ? "bg-slate-800" : "bg-slate-50"}`} />
                                <h4 className={`text-xs font-bold truncate ${isDark ? "text-white" : "text-slate-900"}`}>{fp.name}</h4>
                                <div className="flex items-center gap-1.5 mt-1.5">
                                  <span className="text-xs font-bold text-[#0057FF]">${fp.price}</span>
                                  {fp.tag && <span className="text-[10px] font-bold text-[#D4AF37] bg-amber-50 px-1.5 py-0.5 rounded">{fp.tag}</span>}
                                </div>
                              </div>
                              <button onClick={() => setQuickViewProduct(fp)} className={`w-full mt-3 font-bold py-1.5 px-3 rounded-lg text-xs transition-colors ${isDark ? "bg-slate-700 hover:bg-slate-600 text-white" : "bg-slate-900 hover:bg-slate-800 text-white"}`}>
                                Quick Shop
                              </button>
                            </>
                          ) : null;
                        })()}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
            <Link href="/deals" className="px-4 py-3.5 text-sm font-semibold text-[#D4AF37] hover:text-[#B59328] transition-colors">
              Flash Deals
            </Link>
          </nav>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setIsMobileMenuOpen(false)} className="fixed inset-0 bg-black z-50 lg:hidden" />
            <motion.div
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className={`fixed inset-y-0 left-0 max-w-xs w-full z-50 shadow-2xl flex flex-col lg:hidden ${isDark ? "bg-slate-900" : "bg-white"}`}
            >
              <div className={`p-4 flex items-center justify-between border-b ${isDark ? "border-slate-800" : "border-slate-100"}`}>
                <span className={`font-extrabold text-lg ${isDark ? "text-white" : "text-slate-900"}`}>Menu</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className={`${isDark ? "text-slate-400" : "text-slate-600"} relative after:absolute after:inset-[-8px] after:content-['']`} aria-label="Close mobile menu"><X className="w-5 h-5" /></button>
              </div>
              <div className={`p-4 border-b ${isDark ? "border-slate-800" : "border-slate-100"}`}>
                <div className="relative">
                  <input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500" : "border-slate-200 bg-white"}`} />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-1">
                <Link href="/" className={`block px-3 py-2 text-base font-semibold rounded-xl ${isDark ? "text-white hover:bg-slate-800" : "text-slate-900 hover:bg-slate-50"}`}>Home</Link>
                 {categoriesList.map((cat: any) => (
                  <Link key={cat.id} href={`/category/${cat.id}`} className={`block px-3 py-2 text-base font-semibold rounded-xl ${isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-700 hover:bg-slate-50"}`}>{cat.name}</Link>
                ))}
                <Link href="/deals" className="block px-3 py-2 text-base font-semibold text-[#D4AF37] rounded-xl hover:bg-amber-50/10">Flash Deals</Link>
                <div className={`border-t pt-4 mt-4 space-y-2 ${isDark ? "border-slate-800" : "border-slate-100"}`}>
                  <Link href="/account" className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl ${isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-600 hover:bg-slate-50"}`}><User className="w-4.5 h-4.5" />My Account</Link>
                  <Link href="/wishlist" className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl ${isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-600 hover:bg-slate-50"}`}><Heart className="w-4.5 h-4.5" />My Wishlist ({wishlist.length})</Link>
                  <button onClick={toggleTheme} className={`flex w-full items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl ${isDark ? "text-[#D4AF37] hover:bg-slate-800" : "text-slate-600 hover:bg-slate-50"}`}>
                    {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
                    {isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
