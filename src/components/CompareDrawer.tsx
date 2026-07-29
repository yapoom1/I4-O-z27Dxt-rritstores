"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { Product } from "@/types";
import { X, Check, Plus, ShoppingBag, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

export const CompareDrawer: React.FC = () => {
  const { compareList, clearCompare, isCompareOpen, setIsCompareOpen, toggleCompare, addToCart } = useStore();

  if (compareList.length === 0) return null;

  // Gather all unique spec keys across compared products
  const allSpecKeys = Array.from(
    new Set(compareList.flatMap(p => Object.keys(p.specs ?? {})))
  );

  const handleAddAllToCart = () => {
    compareList.forEach(p => {
      addToCart(p, 1, { color: p.colors?.[0] ?? "" });
    });
  };

  return (
    <>
      {/* Floating trigger bar */}
      <AnimatePresence>
        {!isCompareOpen && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-5 py-3 rounded-2xl glass border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center gap-2">
              {compareList.map(p => (
                <div key={p.id} className="relative group">
                  <Image src={p.image} alt={p.name} width={40} height={40} className="w-10 h-10 object-contain bg-[#1E293B] rounded-xl p-1" />
                  <button
                    onClick={() => toggleCompare(p)}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity relative after:absolute after:inset-[-16px] after:content-['']"
                    aria-label="Remove from comparison"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
              {compareList.length < 3 && (
                <div className="w-10 h-10 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center">
                  <Plus className="w-4 h-4 text-[#94A3B8]" />
                </div>
              )}
            </div>
            <button
              onClick={() => setIsCompareOpen(true)}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
            >
              Compare ({compareList.length})
            </button>
            <button onClick={clearCompare} className="text-[#94A3B8] hover:text-white transition-colors p-1 relative after:absolute after:inset-[-12px] after:content-['']" aria-label="Close comparison panel">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full compare modal */}
      <AnimatePresence>
        {isCompareOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCompareOpen(false)}
              className="fixed inset-0 bg-black z-50"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="fixed bottom-0 left-0 right-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-3xl shadow-[0_-20px_80px_rgba(0,0,0,0.7)]"
              style={{ background: "#0F172A", borderTop: "1px solid rgba(255,255,255,0.08)" }}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 bg-white/20 rounded-full" />
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-black text-white">Product Comparison</h2>
                    <p className="text-xs text-[#94A3B8] mt-0.5">Side-by-side spec analysis</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleAddAllToCart}
                      className="flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add All to Cart
                    </button>
                    <button
                      onClick={() => setIsCompareOpen(false)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#94A3B8] hover:text-white transition-colors relative after:absolute after:inset-[-8px] after:content-['']"
                      aria-label="Minimize comparison modal"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <button onClick={clearCompare} className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors relative after:absolute after:inset-[-8px] after:content-['']" aria-label="Clear all compared items">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Product headers */}
                <div className={`grid gap-4 mb-4`} style={{ gridTemplateColumns: `200px repeat(${compareList.length}, 1fr)` }}>
                  <div />
                  {compareList.map(p => (
                    <div key={p.id} className="bg-[#1E293B] rounded-2xl p-4 text-center relative">
                      <button
                        onClick={() => toggleCompare(p)}
                        className="absolute top-2 right-2 p-1 rounded-lg bg-white/5 hover:bg-red-500/20 text-[#94A3B8] hover:text-red-400 transition-colors relative after:absolute after:inset-[-14px] after:content-['']"
                        aria-label="Remove from comparison"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <Image src={p.image} alt={p.name} width={80} height={80} className="w-20 h-20 object-contain mx-auto mb-3" />
                      <h3 className="text-xs font-bold text-white leading-snug mb-1">{p.name}</h3>
                      <p className="text-lg font-black text-[#2563EB]">${p.price}</p>
                      <Link
                        href={`/product/${p.id}`}
                        className="mt-2 block text-[10px] font-bold text-[#94A3B8] hover:text-white transition-colors"
                      >
                        View Details →
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Spec rows */}
                <div className="rounded-2xl overflow-hidden border border-white/5">
                  {/* Rating row */}
                  <div className={`grid gap-4 p-3 bg-[#1E293B]/40`} style={{ gridTemplateColumns: `200px repeat(${compareList.length}, 1fr)` }}>
                    <span className="text-xs font-bold text-[#94A3B8] flex items-center">Rating</span>
                    {compareList.map(p => {
                      const best = Math.max(...compareList.map(x => x.rating));
                      return (
                        <span key={p.id} className={`text-xs font-bold text-center ${p.rating === best ? "text-[#39FF14]" : "text-white"}`}>
                          ★ {p.rating} ({p.reviewsCount})
                        </span>
                      );
                    })}
                  </div>
                  {/* Price row */}
                  <div className={`grid gap-4 p-3`} style={{ gridTemplateColumns: `200px repeat(${compareList.length}, 1fr)` }}>
                    <span className="text-xs font-bold text-[#94A3B8] flex items-center">Price</span>
                    {compareList.map(p => {
                      const lowest = Math.min(...compareList.map(x => x.price));
                      return (
                        <div key={p.id} className="text-center">
                          <span className={`text-sm font-black ${p.price === lowest ? "text-[#39FF14]" : "text-white"}`}>
                            ${p.price}
                          </span>
                          {p.price === lowest && <span className="ml-1 text-[9px] font-bold text-[#39FF14] bg-[#39FF14]/10 px-1.5 py-0.5 rounded">Best</span>}
                        </div>
                      );
                    })}
                  </div>
                  {/* Spec rows */}
                  {allSpecKeys.map((key, idx) => (
                    <div
                      key={key}
                      className={`grid gap-4 p-3 ${idx % 2 === 0 ? "bg-[#1E293B]/40" : ""}`}
                      style={{ gridTemplateColumns: `200px repeat(${compareList.length}, 1fr)` }}
                    >
                      <span className="text-xs font-bold text-[#94A3B8] flex items-start pt-0.5">{key}</span>
                      {compareList.map(p => (
                        <span key={p.id} className="text-xs text-white text-center leading-snug">
                          {p.specs?.[key] ? (
                            <span className="flex items-start gap-1 justify-center">
                              <Check className="w-3 h-3 text-[#39FF14] shrink-0 mt-0.5" />
                              {p.specs[key]}
                            </span>
                          ) : (
                            <span className="text-[#475569]">—</span>
                          )}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
