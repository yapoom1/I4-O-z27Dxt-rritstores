"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";
import { Zap, Timer } from "lucide-react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";

const Footer = dynamic(() => import("@/components/Footer").then(m => m.Footer), { ssr: true });

function useCountdown(target: Date | null) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });
  useEffect(() => {
    if (!target) return;
    const update = () => {
      const diff = Math.max(0, target.getTime() - Date.now());
      setTimeLeft({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [target]);
  return timeLeft;
}

export default function DealsClient() {
  const { theme, productsList } = useStore();
  const isDark = theme === "dark";

  const [isMounted, setIsMounted] = useState(false);
  const [dealEnd, setDealEnd] = useState<Date | null>(null);

  useEffect(() => {
    setIsMounted(true);
    const d = new Date();
    d.setHours(d.getHours() + 8, 0, 0, 0);
    setDealEnd(d);
  }, []);

  const dealProducts = productsList.filter((p: any) => p.originalPrice).slice(0, 12);
  const allProducts = productsList.slice(0, 8);

  const { h, m, s } = useCountdown(dealEnd);

  const bg = isDark ? "bg-[#090d16]" : "bg-slate-50";
  const text = isDark ? "text-white" : "text-slate-900";

  return (
    <div className={`min-h-screen flex flex-col ${bg}`}>
      <Header />

      <main className="flex-1">
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-[#0057FF] via-[#0044CC] to-[#003399] py-14 px-4 relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/5 translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#D4AF37]/10 -translate-x-1/2 translate-y-1/2" />
          </div>
          <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-5 h-5 text-[#D4AF37] fill-current" />
                <span className="text-xs font-extrabold text-[#D4AF37] uppercase tracking-widest">Limited Time Offer</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                Flash Deals &amp;<br />
                <span className="text-[#D4AF37]">Mega Savings</span>
              </h1>
              <p className="text-blue-100 text-sm mt-3 max-w-md leading-relaxed">
                Exclusive discounts on top-tier electronics. Don&apos;t miss out — these deals expire soon!
              </p>
            </div>
            {/* Countdown */}
            <div className="flex items-center gap-3">
              <Timer className="w-5 h-5 text-[#D4AF37]" />
              <div className="flex items-center gap-2">
                {[
                  { label: "HRS", value: isMounted ? h : 0 },
                  { label: "MIN", value: isMounted ? m : 0 },
                  { label: "SEC", value: isMounted ? s : 0 },
                ].map(({ label, value }, i) => (
                  <React.Fragment key={label}>
                    {i > 0 && <span className="text-2xl font-black text-[#D4AF37]">:</span>}
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 bg-[#D4AF37] text-slate-900 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg">
                        {String(value).padStart(2, "0")}
                      </div>
                      <span className="text-[9px] font-extrabold text-blue-200 mt-1 tracking-widest">{label}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Flash Deal Products */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center gap-3 mb-8">
            <Zap className="w-5 h-5 text-[#D4AF37] fill-current" />
            <h2 className={`text-xl font-extrabold ${text}`}>Flash Deal Products</h2>
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${isDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}>
              {dealProducts.length} deals
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {dealProducts.map((product: any, i: number) => (
              <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <ProductCard product={product} priority={i < 2} />
              </motion.div>
            ))}
          </div>

          {/* All Products */}
          <div className="mt-16">
            <h2 className={`text-xl font-extrabold mb-8 ${text}`}>All Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {allProducts.map((product: any, i: number) => (
                <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
