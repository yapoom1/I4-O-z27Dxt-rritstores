"use client";

import React, { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, Gift } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

export const SlideOutCart: React.FC = () => {
  const {
    cart, isCartOpen, setIsCartOpen, removeFromCart, updateCartQuantity,
    cartTotal, freeShippingThreshold, isFreeShippingEligible,
    checkoutPromoCode, setCheckoutPromoCode, setCheckoutStep, theme
  } = useStore();
  const isDark = theme === "dark";

  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState(false);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === "ELECTRO25") {
      setCheckoutPromoCode("ELECTRO25"); setPromoSuccess(true); setPromoError("");
    } else {
      setPromoError("Invalid code. Try 'ELECTRO25'"); setPromoSuccess(false);
    }
  };

  const discountAmount = checkoutPromoCode === "ELECTRO25" ? cartTotal * 0.25 : 0;
  const shippingCost = cart.length === 0 ? 0 : isFreeShippingEligible ? 0 : 9.99;
  const finalTotal = cartTotal - discountAmount + shippingCost;
  const shippingPct = Math.min((cartTotal / freeShippingThreshold) * 100, 100);
  const remaining = freeShippingThreshold - cartTotal;

  const bg = isDark ? "bg-[#121824]" : "bg-white";
  const border = isDark ? "border-slate-700" : "border-slate-100";
  const text = isDark ? "text-white" : "text-slate-900";
  const subtext = isDark ? "text-slate-400" : "text-slate-600";
  const itemBg = isDark ? "bg-slate-800" : "bg-slate-50";

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setIsCartOpen(false)} className="fixed inset-0 bg-black z-50 cursor-pointer" />
          <motion.div
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className={`fixed inset-y-0 right-0 w-full sm:max-w-md shadow-2xl z-50 flex flex-col h-full transition-colors duration-300 ${bg}`}
          >
            {/* Header */}
            <div className={`p-5 border-b ${border} flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#0057FF]" />
                <h2 className={`font-extrabold text-lg ${text}`}>Your Cart</h2>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isDark ? "bg-slate-700 text-slate-300" : "bg-slate-100 text-slate-700"}`}>
                  {cart.reduce((t, i) => t + i.quantity, 0)}
                </span>
              </div>
              <button onClick={() => setIsCartOpen(false)} className={`p-2 rounded-full transition-colors relative after:absolute after:inset-[-6px] after:content-[''] ${isDark ? "text-slate-400 hover:text-white hover:bg-slate-700" : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"}`} aria-label="Close cart">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Shipping Progress */}
            {cart.length > 0 && (
              <div className={`p-4 border-b ${border} ${isDark ? "bg-slate-800/50" : "bg-slate-50"}`}>
                <div className="flex justify-between items-center mb-2">
                  {isFreeShippingEligible ? (
                    <span className="text-xs font-bold text-[#D4AF37] flex items-center gap-1.5">
                      <Gift className="w-4 h-4 animate-bounce" /> You unlocked FREE shipping!
                    </span>
                  ) : (
                    <span className={`text-xs font-semibold ${subtext}`}>
                      Spend <strong className="text-[#0057FF]">${remaining.toFixed(2)}</strong> more for <strong className="text-[#D4AF37]">FREE SHIPPING</strong>
                    </span>
                  )}
                  <span className={`text-xs font-bold ${subtext}`}>{Math.round(shippingPct)}%</span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${isDark ? "bg-slate-700" : "bg-slate-200"}`}>
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${shippingPct}%` }} transition={{ duration: 0.5 }}
                    className={`h-full rounded-full ${isFreeShippingEligible ? "bg-[#D4AF37]" : "bg-[#0057FF]"}`}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4 text-[#0057FF]">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className={`font-bold text-lg ${text}`}>Your cart is empty</h3>
                  <p className={`text-sm max-w-[240px] mt-2 ${subtext}`}>Add some items to get started.</p>
                  <button onClick={() => setIsCartOpen(false)} className="mt-6 bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-2.5 px-6 rounded-full text-sm transition-colors">
                    Continue Shopping
                  </button>
                </div>
              ) : (
                cart.map((item, index) => (
                  <motion.div
                    key={`${item.product.id}-${item.selectedColor}-${item.selectedStorage}`}
                    initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                    className={`flex gap-4 p-3 rounded-2xl border transition-all ${isDark ? "border-slate-700 hover:border-slate-600" : "border-slate-100 hover:border-slate-200 hover:shadow-sm"}`}
                  >
                    <Image src={item.product.image} alt={item.product.name} width={80} height={80} loading="lazy" decoding="async" sizes="80px" className={`w-20 h-20 object-contain rounded-xl border shrink-0 ${isDark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-100"}`} />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 className={`font-bold text-sm truncate leading-snug ${text}`}>{item.product.name}</h4>
                        <div className={`flex flex-wrap gap-x-2 text-xs mt-1 ${subtext}`}>
                          {item.selectedColor && <span>Color: <strong>{item.selectedColor}</strong></span>}
                          {item.selectedStorage && <span>Storage: <strong>{item.selectedStorage}</strong></span>}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className={`flex items-center border rounded-full py-1 px-2.5 ${isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"}`}>
                          <button 
                            onClick={() => {
                              const options = {
                                selectedColor: item.selectedColor,
                                selectedStorage: item.selectedStorage || "",
                                selectedSwitches: item.selectedSwitches || "",
                                selectedRamSsl: item.selectedRamSsl || ""
                              };
                              if (item.quantity > 1) {
                                updateCartQuantity(item.product.id, options, item.quantity - 1);
                              } else {
                                removeFromCart(item.product.id, options);
                              }
                            }} 
                            className={`transition-colors relative after:absolute after:inset-[-14px] after:content-[''] ${isDark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-800"}`} 
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className={`w-8 text-center text-xs font-bold ${text}`}>{item.quantity}</span>
                          <button onClick={() => updateCartQuantity(item.product.id, { selectedColor: item.selectedColor, selectedStorage: item.selectedStorage || "", selectedSwitches: item.selectedSwitches || "", selectedRamSsl: item.selectedRamSsl || "" }, item.quantity + 1)} className={`transition-colors relative after:absolute after:inset-[-14px] after:content-[''] ${isDark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-800"}`} aria-label="Increase quantity">
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-extrabold ${text}`}>${(item.product.price * item.quantity).toFixed(2)}</span>
                          <button onClick={() => removeFromCart(item.product.id, { selectedColor: item.selectedColor, selectedStorage: item.selectedStorage || "", selectedSwitches: item.selectedSwitches || "", selectedRamSsl: item.selectedRamSsl || "" })} className="text-slate-400 hover:text-red-500 transition-colors p-1 relative after:absolute after:inset-[-12px] after:content-['']" aria-label="Remove item from cart">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className={`p-5 border-t ${border}`}>
                {/* Promo */}
                <form onSubmit={handleApplyPromo} className="mb-4">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input type="text" placeholder="Discount code (ELECTRO25)" value={promoInput} onChange={(e) => setPromoInput(e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${
                          promoSuccess ? "border-[#D4AF37]/40 bg-amber-50/10 text-[#D4AF37]" : isDark ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500" : "border-slate-200 bg-slate-50"
                        }`} />
                      <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                    <button type="submit" className={`font-bold text-xs py-2 px-4 rounded-xl transition-colors shrink-0 ${isDark ? "bg-slate-700 hover:bg-slate-600 text-white" : "bg-slate-900 hover:bg-slate-800 text-white"}`}>Apply</button>
                  </div>
                  {promoSuccess && <p className="text-[11px] font-semibold text-[#D4AF37] mt-1.5">✓ 25% discount applied!</p>}
                  {promoError && <p className={`text-[11px] font-semibold mt-1.5 ${isDark ? "text-red-400" : "text-red-600"}`}>{promoError}</p>}
                </form>

                {/* Totals */}
                <div className="space-y-2 mb-5">
                  <div className={`flex justify-between text-sm font-medium ${subtext}`}>
                    <span>Subtotal</span><span className={`font-bold ${text}`}>${cartTotal.toFixed(2)}</span>
                  </div>
                  {checkoutPromoCode && (
                    <div className="flex justify-between text-sm font-medium text-[#D4AF37]">
                      <span>Promo Discount (25%)</span><span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className={`flex justify-between text-sm font-medium ${subtext}`}>
                    <span>Shipping</span>
                    <span className={shippingCost === 0 ? "text-[#D4AF37] font-bold" : `font-bold ${text}`}>
                      {shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  <div className={`border-t pt-2.5 flex justify-between items-center ${border}`}>
                    <span className={`font-extrabold text-base ${text}`}>Total</span>
                    <span className="font-black text-xl text-[#0057FF]">${finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => { setIsCartOpen(false); setCheckoutStep("checkout"); window.location.href = "/checkout"; }}
                  className="w-full bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-lg hover:shadow-[0_20px_40px_-15px_rgba(0,87,255,0.4)] transition-all group"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
