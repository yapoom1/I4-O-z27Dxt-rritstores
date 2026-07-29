"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";

const Footer = dynamic(() => import("@/components/Footer").then(m => m.Footer), { ssr: true });

export default function WishlistClient() {
  const { wishlist, theme } = useStore();
  const isDark = theme === "dark";

  return (
    <div className={`min-h-screen flex flex-col ${isDark ? "bg-[#090d16]" : "bg-slate-50"}`}>
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-[#0057FF]/10 rounded-xl">
              <Heart className="w-5 h-5 text-[#0057FF]" />
            </div>
            <div>
              <h1 className={`text-2xl font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                My Wishlist
              </h1>
              <p className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
              </p>
            </div>
          </div>
        </div>

        {wishlist.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-32 text-center"
          >
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${isDark ? "bg-slate-800" : "bg-slate-100"}`}>
              <Heart className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className={`text-2xl font-extrabold mb-3 ${isDark ? "text-white" : "text-slate-900"}`}>
              Your wishlist is empty
            </h2>
            <p className={`text-sm max-w-sm leading-relaxed mb-8 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Save your favourite items by tapping the ♡ icon on any product. They&apos;ll appear here for easy checkout later.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-3 px-8 rounded-full text-sm transition-all shadow-lg hover:shadow-[0_15px_30px_-10px_rgba(0,87,255,0.4)]"
            >
              <ShoppingBag className="w-4 h-4" />
              Browse Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        ) : (
          <>
            <div className={`rounded-2xl border p-4 mb-8 flex items-center justify-between ${isDark ? "bg-slate-800/60 border-slate-700" : "bg-white border-slate-100"}`}>
              <p className={`text-sm font-semibold ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                {wishlist.length} saved item{wishlist.length !== 1 ? "s" : ""}
              </p>
              <Link href="/" className="text-xs font-bold text-[#0057FF] hover:text-[#0046CC] flex items-center gap-1">
                Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {wishlist.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                >
                  <ProductCard product={product} priority={index < 2} />
                </motion.div>
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
