"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Mail, Facebook, Instagram, Twitter, Shield, CreditCard, RefreshCw, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import RRITLogo from "@/components/RRITLogo";

export const Footer = React.memo(() => {
  const { theme } = useStore();
  const isDark = theme === "dark";
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() !== "") { setSubmitted(true); setEmail(""); }
  };

  return (
    <footer className={`pt-16 pb-8 border-t mt-auto transition-colors duration-300 ${isDark ? "bg-[#090d16] border-slate-800 text-slate-400" : "bg-slate-900 border-slate-800 text-slate-300"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Newsletter block */}
        <div className="bg-gradient-to-r from-[#0057FF] to-[#003DB3] rounded-3xl p-8 sm:p-12 mb-16 shadow-[0_20px_60px_-15px_rgba(0,87,255,0.4)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-20 w-32 h-32 rounded-full bg-[#D4AF37]/10" />
          <div className="relative z-10 max-w-2xl">
            <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest bg-[#D4AF37]/10 px-3 py-1 rounded-full">
              Newsletter
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 tracking-tight">
              Unlock 10% off your first premium purchase
            </h2>
            <p className="text-blue-100 text-sm mt-3 leading-relaxed max-w-lg">
              Subscribe and receive flash deal alerts, product drops, and exclusive discounts.
            </p>
            <form onSubmit={handleSubscribe} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md">
              <div className="relative flex-1">
                <input type="email" required placeholder="Enter your email address" value={email} onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address for newsletter"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-blue-100 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] text-sm" />
                <Mail className="w-5 h-5 text-blue-200 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <button type="submit" className="bg-[#D4AF37] hover:bg-[#B59328] text-slate-900 font-extrabold py-3 px-6 rounded-2xl text-sm transition-all shrink-0 shadow-lg">
                Join Now
              </button>
            </form>
            {submitted && <p className="text-[#D4AF37] text-sm font-semibold mt-3 animate-pulse">✓ You&rsquo;re subscribed! Check your inbox for your discount code.</p>}
          </div>
        </div>

        {/* Trust badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-slate-800 text-slate-200">
          {[
            { Icon: Truck, title: "Free Express Shipping", desc: "On orders over $150. Fast delivery, secure dispatch." },
            { Icon: RefreshCw, title: "Easy 30-Day Returns", desc: "No questions asked return portal and prepaid label." },
            { Icon: Shield, title: "2-Year Full Warranty", desc: "Certified quality assurance on every single item." },
            { Icon: CreditCard, title: "100% Secure Checkout", desc: "SSL encryption and certified payment processors." },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="w-6 h-6 text-[#0057FF] shrink-0" />
              <div>
                <h4 className="font-bold text-sm text-white">{title}</h4>
                <p className="text-xs text-slate-500 mt-1">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Links grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 py-12">
          <div className="col-span-2 space-y-4">
            <RRITLogo height={44} color="#ffffff" />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              A design-centric electronics e-commerce experience providing cutting-edge consumer gear with premium support and high utility.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {[
                { Icon: Facebook, name: "Facebook" },
                { Icon: Instagram, name: "Instagram" },
                { Icon: Twitter, name: "Twitter" }
              ].map(({ Icon, name }) => (
                <Link key={name} href="#" className="p-2 bg-slate-800 hover:bg-[#0057FF] hover:text-white rounded-xl text-slate-400 transition-colors relative after:absolute after:inset-[-8px] after:content-['']" aria-label={name}>
                  <Icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white mb-4">Shop Categories</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              {["Audio Equipment", "Smart Wearables", "Flagship Phones", "Computing & Laptops", "Accessories"].map((l) => (
                <li key={l}><Link href="#" className="hover:text-[#0057FF] transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white mb-4">Support</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              {["Track Order", "Help Center & FAQ", "Returns & Refunds", "Product Registration", "Contact Support"].map((l) => (
                <li key={l}><Link href="#" className="hover:text-[#0057FF] transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white mb-4">Company</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              {["Our Story", "Careers", "Affiliate Program", "Wholesale & B2B", "Terms of Service"].map((l) => (
                <li key={l}><Link href="#" className="hover:text-[#0057FF] transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <p>© {currentYear} RR IT STORES. Engineered with premium visual aesthetics.</p>
          <div className="flex items-center gap-6">
            {["Privacy Policy", "Terms of Use", "Sitemap"].map((l) => (
              <Link key={l} href="#" className="hover:text-slate-400 transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = "Footer";
