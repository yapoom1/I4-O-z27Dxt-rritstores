"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/context/StoreContext";
import { X, Star, Plus, Minus, ShoppingBag, Heart, ShieldCheck, Truck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, isInWishlist, theme, user } = useStore();
  const router = useRouter();
  const isDark = theme === "dark";

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedColor(quickViewProduct.colors ? quickViewProduct.colors[0] : "");
      const init: Record<string, string> = {};
      quickViewProduct.options?.forEach((opt) => { init[opt.name.toLowerCase()] = opt.values[0]; });
      setSelectedOptions(init);
      setQuantity(1);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;
  const product = quickViewProduct;
  const isFavorite = isInWishlist(product.id);

  const bg = isDark ? "bg-[#121824]" : "bg-white";
  const border = isDark ? "border-slate-700" : "border-slate-100";
  const text = isDark ? "text-white" : "text-slate-900";
  const subtext = isDark ? "text-slate-400" : "text-slate-600";

  const handleAddToCart = () => {
    if (!user) {
      alert("Please login to add items to your cart.");
      setQuickViewProduct(null);
      router.push("/account");
      return;
    }
    addToCart(product, quantity, { color: selectedColor, ...selectedOptions });
    setQuickViewProduct(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }} onClick={() => setQuickViewProduct(null)} className="fixed inset-0 bg-black cursor-pointer" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className={`w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden relative z-10 flex flex-col md:flex-row max-h-[90vh] overflow-y-auto md:overflow-visible transition-colors ${bg}`}
        >
          <button onClick={() => setQuickViewProduct(null)} className={`absolute right-4 top-4 z-20 p-2 rounded-full transition-colors relative after:absolute after:inset-[-6px] after:content-[''] ${isDark ? "bg-slate-700 hover:bg-slate-600 text-slate-300" : "bg-slate-100 hover:bg-slate-200 text-slate-600"}`} aria-label="Close modal">
            <X className="w-5 h-5" />
          </button>

          {/* Image */}
          <div className={`md:w-1/2 p-6 flex items-center justify-center min-h-[300px] relative border-b md:border-b-0 md:border-r ${isDark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-100"}`}>
            {product.tag && <span className="absolute left-6 top-6 bg-[#0057FF] text-white text-xs font-extrabold px-3 py-1.5 rounded-full">{product.tag}</span>}
            <Image src={product.image} alt={product.name} width={400} height={256} className="w-full h-64 object-contain p-2 hover:scale-105 transition-transform duration-300" />
          </div>

          {/* Info */}
          <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
            <div>
              <span className={`text-[10px] font-bold ${isDark ? "text-[#0057FF]" : "text-[#0046CC]"} uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-full`}>{product.category}</span>
              <h2 className={`font-extrabold text-xl sm:text-2xl mt-3 leading-snug ${text}`}>{product.name}</h2>

              <div className="flex items-center gap-2 mt-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 fill-current ${i < Math.floor(product.rating) ? "text-[#D4AF37]" : isDark ? "text-slate-700" : "text-slate-200"}`} />
                  ))}
                </div>
                <span className={`text-xs font-bold ${text}`}>{product.rating}</span>
                <span className="text-xs text-slate-400">({product.reviewsCount} reviews)</span>
              </div>

              <div className="flex items-baseline gap-2.5 mt-4">
                <span className={`text-2xl font-black ${text}`}>${product.price}</span>
                {product.originalPrice && <span className="text-sm font-semibold text-slate-400 line-through">${product.originalPrice}</span>}
                {product.originalPrice && (
                  <span className="text-xs font-bold text-[#D4AF37] bg-amber-50 px-2 py-0.5 rounded-md">Save ${product.originalPrice - product.price}</span>
                )}
              </div>

              <p className={`text-xs mt-4 leading-relaxed line-clamp-3 ${subtext}`}>{product.description}</p>
              <hr className={`my-4 ${border}`} />

              <div className="space-y-4">
                {product.colors && (
                  <div>
                    <label className={`text-xs font-bold uppercase tracking-wider block mb-2 ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                      Color: <span className="text-slate-500 font-medium">{selectedColor}</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((color) => (
                        <button key={color} onClick={() => setSelectedColor(color)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all relative after:absolute after:inset-y-[-8px] after:inset-x-0 after:content-[''] ${
                            selectedColor === color
                              ? `border-[#0057FF] bg-blue-50 ${isDark ? "text-[#0057FF]" : "text-[#0046CC]"} ring-2 ring-[#0057FF]/20`
                              : isDark ? "border-slate-600 text-slate-300 hover:border-slate-500" : "border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}>{color}</button>
                      ))}
                    </div>
                  </div>
                )}
                {product.options?.map((opt) => (
                  <div key={opt.name}>
                    <label className={`text-xs font-bold uppercase tracking-wider block mb-2 ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                      {opt.name}: <span className="text-slate-500 font-medium">{selectedOptions[opt.name.toLowerCase()] || opt.values[0]}</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {opt.values.map((val) => (
                        <button key={val} onClick={() => setSelectedOptions((prev) => ({ ...prev, [opt.name.toLowerCase()]: val }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all relative after:absolute after:inset-y-[-8px] after:inset-x-0 after:content-[''] ${
                            (selectedOptions[opt.name.toLowerCase()] || opt.values[0]) === val
                              ? `border-[#0057FF] bg-blue-50 ${isDark ? "text-[#0057FF]" : "text-[#0046CC]"}`
                              : isDark ? "border-slate-600 text-slate-300 hover:border-slate-500" : "border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}>{val}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className={`flex items-center border rounded-2xl py-2 px-4 shrink-0 ${isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"}`}>
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className={`${isDark ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-800"} relative after:absolute after:inset-[-12px] after:content-['']`} aria-label="Decrease quantity"><Minus className="w-4 h-4" /></button>
                  <span className={`w-12 text-center text-sm font-bold ${text}`}>{quantity}</span>
                  <button onClick={() => setQuantity((q) => q + 1)} className={`${isDark ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-800"} relative after:absolute after:inset-[-12px] after:content-['']`} aria-label="Increase quantity"><Plus className="w-4 h-4" /></button>
                </div>
                <button onClick={handleAddToCart} className="flex-1 bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-lg transition-all">
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </button>
                <button onClick={() => toggleWishlist(product)}
                  className={`p-3 rounded-2xl border shrink-0 transition-colors relative after:absolute after:inset-[-2px] after:content-[''] ${isFavorite ? "border-red-200 bg-red-50 text-red-500" : isDark ? "border-slate-600 hover:bg-slate-700 text-slate-400" : "border-slate-200 hover:bg-slate-50 text-slate-600"}`} aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}>
                  <Heart className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`} />
                </button>
              </div>
              <div className={`grid grid-cols-2 gap-3 pt-2 text-[11px] font-semibold ${subtext}`}>
                <span className="flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-[#D4AF37]" />Free Shipping Eligible</span>
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />2-Year Warranty</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
