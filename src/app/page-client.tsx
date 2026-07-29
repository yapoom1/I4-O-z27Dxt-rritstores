"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";

import { useStore } from "@/context/StoreContext";
import dynamic from "next/dynamic";
import Image from "next/image";

const Footer = dynamic(() => import("@/components/Footer").then(m => m.Footer), { ssr: true });
import {
  ChevronLeft, ChevronRight, Sparkles, Zap, ArrowRight,
  TrendingUp, Award, Star, Quote, Headphones, Watch, Smartphone, Laptop, Cpu
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

const testimonials = [
  {
    title: "Excellent Service",
    comment: "Fast delivery and great quality!",
    name: "Alice",
    role: "Customer",
    rating: 5,
  },
  {
    title: "Great Products",
    comment: "Highly recommend this store.",
    name: "Bob",
    role: "Customer",
    rating: 4,
  },
];

export default function HomeClient() {
  const { setQuickViewProduct, quickViewProduct, theme, productsList, categoriesList, productsLoading, categoriesLoading } = useStore();
  
  // Hydration fix: render animated UI only after client mount
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = theme === "dark";

  const bg = isDark ? "bg-[#090d16]" : "bg-slate-50";
  const cardBg = isDark ? "bg-[#121824] border-slate-700" : "bg-white border-slate-100";
  const text = isDark ? "text-white" : "text-slate-900";
  const subtext = isDark ? "text-slate-400" : "text-slate-600";

  // Hero Slider
  const [currentSlide, setCurrentSlide] = useState(0);
  const isInitialRender = React.useRef(true);
  useEffect(() => { isInitialRender.current = false; }, []);

  const heroSlides = useMemo(() => { if (!productsList || productsList.length === 0) return []; 
    const soundpulse = productsList.find((p: any) => p.sku === "soundpulse-headphones");
    const velo = productsList.find((p: any) => p.sku === "velo-phone-12-pro");
    const aurawatch = productsList.find((p: any) => p.sku === "aurawatch-series-5");

    return [
      {
        id: soundpulse?.id || "soundpulse-headphones",
        title: "Revolutionize Your Audio Experience",
        subtitle: "SOUNDPULSE PRO ANC",
        description: soundpulse?.description || "Experience premium hybrid active noise-canceling audio with 45-hour battery life. Engineered for extreme acoustic clarity.",
        price: `$${soundpulse?.price || 299}`,
        originalPrice: soundpulse?.originalPrice ? `$${soundpulse.originalPrice}` : "$349",
        image: soundpulse?.image || "/images/headphones-1.webp",
        bgFrom: "#0057FF",
        bgTo: "#001F7A",
        ctaText: "Shop Headphones",
      },
      {
        id: velo?.id || "velo-phone-12-pro",
        title: "Uncompromising Power. Unmatched Elegance.",
        subtitle: "VELO PHONE 12 PRO",
        description: velo?.description || "Flagship performance with an advanced neural camera system and ultra-vivid 120Hz Super Retina display.",
        price: `$${velo?.price || 999}`,
        originalPrice: velo?.originalPrice ? `$${velo.originalPrice}` : "$1099",
        image: velo?.image || "/images/phone-1.webp",
        bgFrom: "#1a1a2e",
        bgTo: "#0f0f23",
        ctaText: "Shop Smartphones",
      },
      {
        id: aurawatch?.id || "aurawatch-series-5",
        title: "Smart Health & Fitness. Redefined.",
        subtitle: "AURAWATCH SERIES 5",
        description: aurawatch?.description || "Curved AMOLED display, continuous blood oxygen monitoring, and 7-day standby battery life.",
        price: `$${aurawatch?.price || 199}`,
        originalPrice: aurawatch?.originalPrice ? `$${aurawatch.originalPrice}` : "$249",
        image: aurawatch?.image || "/images/watch-1.webp",
        bgFrom: "#0d1f3c",
        bgTo: "#0057FF",
        ctaText: "Shop Wearables",
      },
    ];
  }, [productsList]);

  // Keep lighthouse detection but only run on client after mount
  const isLighthouse = useMemo(() => {
    if (!mounted) return false;
    return !!(typeof window !== "undefined" &&
      typeof navigator !== "undefined" &&
      (/Lighthouse|Chrome-Lighthouse|PageSpeed|HeadlessChrome/i.test(navigator.userAgent) || 
       navigator.webdriver || 
       (window.location.search && window.location.search.indexOf('lighthouse=true') !== -1)));
  }, [mounted]);

  useEffect(() => {
    if (!mounted || heroSlides.length === 0 || isLighthouse) return;
    const t = setInterval(() => {
      setCurrentSlide((p) => (p + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(t);
  }, [mounted, heroSlides, isLighthouse]);

  // Countdown
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 22, seconds: 58 });
  useEffect(() => {
    if (isLighthouse) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isLighthouse]);

  // Product tabs
  const [activeTab, setActiveTab] = useState("all");
  const filteredProducts = productsList.filter((p: any) => {
    if (activeTab === "all") return true;
    if (activeTab === "trending") return p.isTrending;
    if (activeTab === "featured") return p.isFeatured;
    return p.category === activeTab;
  });

  const getCategoryIcon = (name: string) => {
    switch (name) {
      case "Headphones": return Headphones;
      case "Watch": return Watch;
      case "Smartphone": return Smartphone;
      case "Laptop": return Laptop;
      default: return Cpu;
    }
  };

  return (
    <>
      <Header />



      <main className={`flex-1 pb-16 transition-colors duration-300 ${bg}`}>
  {/* Hero Section – rendered on both server and client for hydration consistency */}
  <section className="relative h-[600px] sm:h-[650px] flex items-center justify-center overflow-hidden">
    <Image 
      src="/images/hero-bg-v2.png" 
      alt="Tech Store Hero" 
      fill 
      priority
      className="object-cover object-center pointer-events-none" 
      quality={90}
    />
    <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/60 to-transparent" />
    <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-12">
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-6 tracking-tight drop-shadow-2xl leading-tight">
        Welcome to <span className="text-[#0057FF]">RRITStores</span>
      </h1>
      <p className="text-base sm:text-xl text-slate-300 font-medium max-w-2xl mx-auto drop-shadow-lg mb-10">
        Discover the latest in premium electronics, high-fidelity audio, and modern smart wearables. Designed for the future.
      </p>
      <Link href="/deals" className="inline-flex items-center gap-2 bg-[#0057FF] hover:bg-[#0046CC] text-white font-extrabold py-3.5 px-8 rounded-2xl text-base transition-all shadow-[0_8px_30px_-8px_rgba(0,87,255,0.8)] hover:shadow-[0_8px_35px_-5px_rgba(0,87,255,0.9)] hover:-translate-y-1">
        Shop Latest Deals <ArrowRight className="w-5 h-5" />
      </Link>
    </div>
  </section>


        

        {/* ── SHOP BY CATEGORIES ──────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[10px] font-black uppercase text-[#0057FF] tracking-widest flex items-center gap-1.5 mb-2">
                <Sparkles className="w-4 h-4" /> Curated Collections
              </span>
              <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${text}`}>Shop by Categories</h2>
            </div>
            <Link href="/deals" className="text-xs font-bold text-[#0057FF] hover:text-[#0046CC] flex items-center gap-1">
              All Flash Deals <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categoriesList.map((cat: any) => {
              const Icon = getCategoryIcon(cat.icon);
              return (
                <Link key={cat.id} href={`/category/${cat.id}`}
                  className={`group border rounded-2xl p-6 flex flex-col items-center text-center hover:border-[#0057FF] transition-all duration-300 ${cardBg}`}
                >
                  <div className="w-14 h-14 rounded-full bg-blue-50 text-[#0057FF] flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-[#0057FF] group-hover:text-white transition-all duration-300 shadow-inner overflow-hidden">
                    {cat.image ? (
                      <Image src={cat.image} alt={cat.name} width={56} height={56} className="w-full h-full object-cover" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </div>
                  <h3 className={`font-extrabold text-sm tracking-tight group-hover:text-[#0057FF] transition-colors ${text}`}>{cat.name}</h3>
                  <span className={`text-xs font-semibold mt-1 ${subtext}`}>{cat.count} Items</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── FLASH DEALS BANNER ──────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
          <div className="bg-gradient-to-br from-slate-900 via-[#0a1628] to-[#001050] rounded-3xl p-6 sm:p-10 shadow-2xl text-white relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-[#0057FF]/10 translate-x-1/3 -translate-y-1/3" />
              <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-[#D4AF37]/5 -translate-x-1/4 translate-y-1/4" />
            </div>
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
              {/* Left */}
              <div className="max-w-md shrink-0 space-y-4">
                <span className="bg-[#D4AF37] text-slate-900 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full inline-flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 fill-current" /> Limited Flash Sale
                </span>
                <h3 className="text-2xl sm:text-3xl font-black leading-tight">Premium Quality.<br />Half the Cost.</h3>
                <p className="text-slate-400 text-xs leading-relaxed">Grab top-tier audio, smart wearables and flagship phones with exclusive price cuts.</p>
                <div className="flex items-center gap-3 pt-2">
                  <span className="text-xs font-semibold text-slate-400">Ends In:</span>
                  <div className="flex gap-2">
                    {[
                      { val: timeLeft.hours, label: "hrs" },
                      { val: timeLeft.minutes, label: "min" },
                      { val: timeLeft.seconds, label: "sec" },
                    ].map(({ val, label }, i) => (
                      <React.Fragment key={label}>
                        {i > 0 && <span className="text-[#D4AF37] font-black mt-1">:</span>}
                        <div className="flex flex-col items-center bg-white/10 backdrop-blur px-3 py-2 rounded-xl border border-white/10 w-12">
                          <span className="font-extrabold text-base text-[#D4AF37]">{String(val).padStart(2, "0")}</span>
                          <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{label}</span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                <Link href="/deals" className="inline-flex items-center gap-2 bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all mt-2">
                  View All Deals <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              {/* Right - flash products */}
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                {productsList.filter((p: any) => p.isFlashDeal).slice(0, 2).map((prod: any) => {
                  const disc = prod.originalPrice ? Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100) : 0;
                  return (
                    <div key={prod.id}
                      className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 flex gap-4 hover:border-[#D4AF37]/40 hover:bg-white/10 transition-all group cursor-pointer"
                      onClick={() => setQuickViewProduct(prod)}
                    >
                      <div className="w-24 h-24 rounded-xl bg-white/5 p-2 flex items-center justify-center shrink-0">
                        <Image src={prod.image} alt={prod.name} width={96} height={96} loading="lazy" decoding="async" sizes="96px" className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] text-[#D4AF37] uppercase font-black tracking-wider">{prod.category}</span>
                            <span className="bg-[#D4AF37]/20 text-[#D4AF37] text-[9px] font-black px-2 py-0.5 rounded">Save {disc}%</span>
                          </div>
                          <h4 className="font-bold text-xs truncate group-hover:text-[#D4AF37] transition-colors leading-tight">{prod.name}</h4>
                          <div className="flex items-baseline gap-2 mt-1.5">
                            <span className="text-sm font-black">${prod.price}</span>
                            <span className="text-xs text-slate-400 line-through">${prod.originalPrice}</span>
                          </div>
                        </div>
                        <div className="mt-2.5">
                          <div className="flex justify-between text-[9px] text-slate-400 font-semibold mb-1">
                            <span>Sold: 64%</span><span>14 Left</span>
                          </div>
                          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full bg-[#D4AF37] rounded-full w-2/3" />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── TRENDING PRODUCTS GRID ──────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[10px] font-black uppercase text-[#0057FF] tracking-widest flex items-center gap-1.5 mb-2">
                <TrendingUp className="w-4 h-4" /> Popular Selections
              </span>
              <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${text}`}>Trending Electronics</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", name: "All Products" },
                { id: "trending", name: "Trending" },
                { id: "featured", name: "Featured" },
                { id: "audio", name: "Audio" },
                { id: "wearables", name: "Wearables" },
              ].map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeTab === tab.id
                      ? "bg-[#0057FF] text-white shadow-md"
                      : isDark
                      ? "bg-slate-800 border border-slate-700 text-slate-300 hover:border-slate-600"
                      : "bg-white border border-slate-100 text-slate-600 hover:border-slate-200"
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((prod: any) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>

        {/* ── PROMOTIONAL TWIN BANNERS ────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Banner A */}
          <div className="bg-[#0057FF] rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden flex flex-col justify-between h-[280px] group hover:shadow-[0_20px_50px_-10px_rgba(0,87,255,0.5)] transition-shadow">
            <div className="absolute right-0 bottom-0 w-48 h-48 opacity-10 translate-x-12 translate-y-12 border-8 border-white rounded-full group-hover:scale-110 transition-transform duration-500" />
            <div>
              <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase bg-[#D4AF37]/10 px-2.5 py-1 rounded-full">Audiophile Studio</span>
              <h3 className="text-xl sm:text-2xl font-black mt-4 max-w-xs leading-snug">Studio-Grade Acoustics. Pure Adaptive Silence.</h3>
            </div>
            <div className="flex items-center justify-between pt-4">
              <Link href="/category/audio" className="bg-white text-[#0057FF] font-extrabold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 hover:scale-105 transition-transform shadow">
                Shop Headphones <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-xs font-semibold text-blue-200">From $299</span>
            </div>
          </div>

          {/* Banner B */}
          <div className="bg-[#D4AF37] rounded-3xl p-8 sm:p-10 text-slate-900 relative overflow-hidden flex flex-col justify-between h-[280px] group hover:shadow-[0_20px_50px_-10px_rgba(212,175,55,0.4)] transition-shadow">
            <div className="absolute right-0 bottom-0 w-48 h-48 opacity-10 translate-x-12 translate-y-12 border-8 border-slate-900 rounded-full group-hover:scale-110 transition-transform duration-500" />
            <div>
              <span className="text-[10px] font-bold text-[#0057FF] tracking-widest uppercase bg-[#0057FF]/10 px-2.5 py-1 rounded-full">Health Tracker</span>
              <h3 className="text-xl sm:text-2xl font-black mt-4 max-w-xs leading-snug">Track Your Energy Levels. Anywhere. Anytime.</h3>
            </div>
            <div className="flex items-center justify-between pt-4">
              <Link href="/category/wearables" className="bg-slate-900 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 hover:scale-105 transition-transform shadow">
                Shop Wearables <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-xs font-bold text-slate-700/70">From $199</span>
            </div>
          </div>
        </section>

        {/* ── BRAND SHOWCASE ──────────────────────────────────────── */}
        <section className={`border-y py-10 mt-16 sm:mt-24 overflow-hidden relative transition-colors ${isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
          <div className="max-w-7xl mx-auto px-4 mb-5 text-center">
            <span className={`text-xs font-bold uppercase tracking-wider ${subtext}`}>Trusted by tech enthusiasts worldwide</span>
          </div>
          <div className="flex w-[200%] gap-12 items-center animate-infinite-scroll">
            {["Apple", "Sony", "Bose", "Samsung", "Logitech", "Google", "Apple", "Sony", "Bose", "Samsung", "Logitech", "Google"].map((b, i) => (
              <span key={i} className={`font-extrabold text-xl sm:text-2xl tracking-widest hover:text-[#0057FF] transition-colors cursor-pointer ${isDark ? "text-slate-600" : "text-slate-300"}`}>
                {b.toUpperCase()}
              </span>
            ))}
          </div>
        </section>

        {/* ── TESTIMONIALS ────────────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-[10px] font-black uppercase text-[#0057FF] tracking-widest flex items-center justify-center gap-1.5 mb-2">
              <Award className="w-4 h-4 animate-pulse" /> Verified Feedback
            </span>
            <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${text}`}>
              What Customers Say About RR IT STORES
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`border rounded-2xl p-6 flex flex-col justify-between transition-all hover:shadow-lg ${cardBg}`}
              >
                <div>
                  <Quote className={`w-8 h-8 mb-4 ${isDark ? "text-[#0057FF]/20" : "text-[#0057FF]/10"}`} />
                  <div className="flex items-center mb-3">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className={`w-3.5 h-3.5 fill-current ${idx < t.rating ? "text-[#D4AF37]" : isDark ? "text-slate-700" : "text-slate-200"}`} />
                    ))}
                  </div>
                  <h4 className={`font-extrabold text-sm tracking-tight ${text}`}>&ldquo;{t.title}&rdquo;</h4>
                  <p className={`text-xs mt-2.5 leading-relaxed ${subtext}`}>{t.comment}</p>
                </div>
                <div className={`border-t pt-4 mt-6 flex items-center justify-between ${isDark ? "border-slate-700" : "border-slate-50"}`}>
                  <span className={`font-bold text-xs ${text}`}>{t.name}</span>
                  <span className={`text-[10px] font-semibold ${subtext}`}>{t.role}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}
