"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";
import { useQuery } from "@apollo/client/react";
import { GET_PRODUCT_DETAIL } from "@/graphql/queries";
import { normalizeProduct } from "@/utils/normalizers";
import { Product } from "@/types";
import Image from "next/image";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";

const Footer = dynamic(() => import("@/components/Footer").then(m => m.Footer), { ssr: true });
import {
  Star, Plus, Minus, ShoppingBag, Heart, Truck,
  ShieldCheck, RotateCcw, Clock, ChevronRight, TrendingUp
} from "lucide-react";
import Link from "next/link";

interface ProductClientProps {
  params: { id: string };
}

export default function ProductClient({ params }: ProductClientProps) {
  const productId = params.id;
  const { addToCart, toggleWishlist, isInWishlist, theme, productsList } = useStore();
  const isDark = theme === "dark";

  const resolvedProductId = productId;
  const isUuid = resolvedProductId.length === 36;
  const { data } = useQuery(GET_PRODUCT_DETAIL, {
    variables: { id: isUuid ? resolvedProductId : "00000000-0000-0000-0000-000000000000" },
    skip: !isUuid || typeof window === "undefined",
  });

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  
  // Resolve product: directly from GraphQL query or fallback to list by SKU slug
  let product: Product | null = (data as any)?.product ? normalizeProduct((data as any).product) : null;
  if (!product && productId) {
    const foundBySku = productsList.find((p: any) => p.sku === productId || p.id === productId);
    if (foundBySku) {
      product = foundBySku;
    }
  }

  useEffect(() => {
    if (product) {
      if (product?.variants?.length) {
      setSelectedColor(product.variants[0].color);
      setActiveImage(product.variants[0].image);
    } else {
      setSelectedColor(product.colors ? product.colors[0] : "");
      setActiveImage(product.image);
    }
      const init: Record<string, string> = {};
      product.options?.forEach((opt: any) => { init[opt.name.toLowerCase()] = opt.values[0]; });
      setSelectedOptions(init);
      setQuantity(1);
    }
  }, [product?.id]);

  const bg = isDark ? "bg-[#090d16]" : "bg-slate-50";
  const cardBg = isDark ? "bg-[#121824] border-slate-700" : "bg-white border-slate-100";
  const text = isDark ? "text-white" : "text-slate-900";
  const subtext = isDark ? "text-slate-400" : "text-slate-600";

  if (!product) {
    return (
      <div className={`min-h-screen flex flex-col ${bg}`}>
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-32 text-center">
          <h2 className={`text-xl font-bold ${text}`}>Product not found</h2>
          <p className={`${subtext} mt-2 text-sm`}>The product you are looking for does not exist or has been removed.</p>
          <Link href="/" className="mt-6 inline-block bg-[#0057FF] text-white font-bold py-2.5 px-6 rounded-full text-sm">
            Back to Home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const isFavorite = isInWishlist(product.id);
  const relatedProducts = productsList.filter((p: any) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const handleAddToCart = () => addToCart(product, quantity, { color: selectedColor, ...selectedOptions });

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${bg}`}>
      <Header />

      {/* Breadcrumb */}
      <div className={`py-3 border-b ${isDark ? "bg-slate-900/50 border-slate-800" : "bg-slate-100/60 border-slate-100"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1.5 text-xs font-semibold overflow-x-auto scrollbar-hide whitespace-nowrap">
          <Link href="/" className={`shrink-0 hover:text-[#0057FF] transition-colors ${subtext}`}>Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <Link href={`/category/${product.category}`} className={`shrink-0 hover:text-[#0057FF] transition-colors capitalize ${subtext}`}>{product.category}</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className={`truncate font-bold shrink-0 max-w-[200px] ${text}`}>{product.name}</span>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">

        {/* Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-start">

          {/* Left: Gallery */}
          <div className="space-y-4">
            <div className={`border rounded-3xl p-6 sm:p-10 flex items-center justify-center h-[350px] sm:h-[450px] relative ${cardBg}`}>
              {product.tag && (
                <span className="absolute left-6 top-6 bg-[#D4AF37] text-slate-900 text-xs font-extrabold px-3 py-1.5 rounded-full shadow-sm">
                  {product.tag}
                </span>
              )}
              <motion.div
                key={activeImage}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-full flex items-center justify-center"
              >
                <Image
                  src={activeImage || product.image}
                  alt={product.name}
                  width={400}
                  height={400}
                  priority
                  decoding="async"
                  sizes="(max-width: 1024px) calc(100vw - 2rem), 400px"
                  className="max-w-full max-h-full object-contain p-2 drop-shadow-lg"
                />
              </motion.div>
            </div>
            <div className="flex gap-3">
              {[product.image, product.hoverImage].map((img: string, i: number) => (
                <button key={i} onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-2xl p-2 border flex items-center justify-center cursor-pointer transition-all ${
                    activeImage === img
                      ? "border-[#0057FF] ring-2 ring-[#0057FF]/20"
                      : isDark ? "border-slate-700 bg-slate-800 hover:border-slate-600" : "border-slate-100 bg-white hover:border-slate-200"
                  }`}
                  aria-label={`View product image ${i + 1}`}
                >
                  <Image src={img} alt="Product view" width={80} height={80} loading="lazy" decoding="async" sizes="80px" className="max-w-full max-h-full object-contain" />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Config */}
          <div className="space-y-6">
            <div>
              <span className={`text-[10px] font-black ${isDark ? "text-[#0057FF]" : "text-[#0046CC]"} uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full`}>
                {product.category}
              </span>
              <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-black mt-4 leading-tight tracking-tight ${text}`}>
                {product.name}
              </h1>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex">
                  {[...Array(5)].map((_, i: number) => (
                    <Star key={i} className={`w-4 h-4 fill-current ${i < Math.floor(product.rating) ? "text-[#D4AF37]" : isDark ? "text-slate-700" : "text-slate-200"}`} />
                  ))}
                </div>
                <span className={`text-xs font-bold ${text}`}>{product.rating} Rating</span>
                <span className="text-slate-400">|</span>
                <span className={`text-xs font-semibold hover:text-[#0057FF] transition-colors cursor-pointer ${subtext}`}>{product.reviewsCount} Reviews</span>
              </div>
            </div>

            {/* Price */}
            <div className={`rounded-2xl p-4 sm:p-5 border flex items-center justify-between ${isDark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-100"}`}>
              <div>
                <span className={`text-[10px] font-bold uppercase tracking-wider block mb-1 ${subtext}`}>Purchase Price</span>
                <div className="flex items-baseline gap-2.5">
                  <span className={`text-2xl sm:text-3xl font-black ${text}`}>₹{product.price}</span>
                  {product.originalPrice && <span className="text-sm text-slate-400 line-through">₹{product.originalPrice}</span>}
                </div>
              </div>
              {product.originalPrice && (
                <div className="text-right">
                  <span className="bg-[#D4AF37] text-slate-900 text-xs font-black px-3 py-1.5 rounded-xl shadow-sm inline-block">
                    Save ${product.originalPrice - product.price}
                  </span>
                  <p className="text-[10px] font-semibold text-[#D4AF37] mt-1">Limited Time Deal</p>
                </div>
              )}
            </div>

            {/* Urgency */}
            <div className={`border rounded-2xl p-4 space-y-3 ${isDark ? "border-slate-700 bg-slate-800/50" : "border-slate-100 bg-white"}`}>
              <div className="flex items-center gap-2 text-xs font-bold text-red-500">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                Only 5 left in stock — order soon!
              </div>
              <div className={`flex items-center gap-2 text-xs font-semibold leading-relaxed ${subtext}`}>
                <Clock className="w-4 h-4 text-[#0057FF] shrink-0" />
                <span>Order within <strong className="text-[#0057FF]">3 hrs 14 mins</strong> and choose <strong className="text-[#D4AF37]">Express Delivery</strong></span>
              </div>
            </div>

            {/* Options */}
            <div className="space-y-5">
              {product.variants?.length ? (
                <div>
                  <label className={`text-xs font-bold uppercase tracking-wider block mb-2 ${isDark ? "text-slate-300" : "text-slate-800"}`}>Color:</label>
                  <div className="flex flex-wrap gap-2.5">
                    {product.variants?.map((variant) => (
                      <button
                        key={variant.color}
                        type="button"
                        className={`w-5 h-5 rounded-full border-2 ${activeImage === variant.image ? "border-[#0057FF]" : "border-transparent"}`}
                        style={{ backgroundColor: variant.colorCode }}
                        onClick={(e) => { e.stopPropagation(); setSelectedColor(variant.color); setActiveImage(variant.image); }}
                        aria-label={variant.color}
                      />
                    ))}
                  </div>
                </div>
              ) : product.colors?.length ? (
                <div>
                  <label className={`text-xs font-bold uppercase tracking-wider block mb-2 ${isDark ? "text-slate-300" : "text-slate-800"}`}>Color: <span className={`font-medium ${subtext}`}>{selectedColor}</span></label>
                  <div className="flex flex-wrap gap-2.5">
                    {product.colors.map((color: string) => (
                      <button
                        key={color}
                        type="button"
                        className={`px-4 py-2 rounded-2xl text-xs font-bold border transition-all relative after:absolute after:inset-y-[-8px] after:inset-x-0 after:content-[''] ${selectedColor === color ? `border-[#0057FF] bg-blue-50 ${isDark ? "text-[#0057FF]" : "text-[#0046CC]"}` : isDark ? "border-slate-600 text-slate-300 bg-slate-800 hover:border-slate-500" : "border-slate-200 text-slate-700 bg-white hover:border-slate-300"}`}
                        onClick={(e) => { e.stopPropagation(); setSelectedColor(color); }}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              {product.options?.map((opt: any) => (
                <div key={opt.name}>
                  <label className={`text-xs font-bold uppercase tracking-wider block mb-2 ${isDark ? "text-slate-300" : "text-slate-800"}`}>
                    {opt.name}: <span className={`font-medium ${subtext}`}>{selectedOptions[opt.name.toLowerCase()] || opt.values[0]}</span>
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {opt.values.map((val: string) => (
                      <button key={val} onClick={() => setSelectedOptions((prev) => ({ ...prev, [opt.name.toLowerCase()]: val }))}
                        className={`px-4 py-2 rounded-2xl text-xs font-bold border transition-all relative after:absolute after:inset-y-[-8px] after:inset-x-0 after:content-[''] ${
                          (selectedOptions[opt.name.toLowerCase()] || opt.values[0]) === val
                            ? `border-[#0057FF] bg-blue-50 ${isDark ? "text-[#0057FF]" : "text-[#0046CC]"}`
                            : isDark ? "border-slate-600 text-slate-300 bg-slate-800 hover:border-slate-500" : "border-slate-200 text-slate-700 bg-white hover:border-slate-300"
                        }`}>{val}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Quantity + CTA */}
            <div className="pt-4 space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch gap-4">
                <div className={`flex items-center border rounded-2xl py-3 px-4 justify-between sm:w-32 shrink-0 ${isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"}`}>
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className={`${isDark ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-800"} relative after:absolute after:inset-[-12px] after:content-['']`} aria-label="Decrease quantity">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className={`text-sm font-bold w-8 text-center ${text}`}>{quantity}</span>
                  <button onClick={() => setQuantity((q) => q + 1)} className={`${isDark ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-800"} relative after:absolute after:inset-[-12px] after:content-['']`} aria-label="Increase quantity">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button onClick={handleAddToCart}
                  className="flex-1 bg-[#0057FF] hover:bg-[#0046CC] text-white font-extrabold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-lg hover:shadow-[0_20px_40px_-15px_rgba(0,87,255,0.4)] transition-all">
                  <ShoppingBag className="w-5 h-5" /> Add to Shopping Bag
                </button>
                <button onClick={() => toggleWishlist(product)}
                  className={`p-3.5 rounded-2xl border shrink-0 transition-colors ${
                    isFavorite ? "border-red-200 bg-red-50 text-red-500" : isDark ? "border-slate-600 bg-slate-800 text-slate-400 hover:text-white" : "border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`} aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}>
                  <Heart className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`} />
                </button>
              </div>
              <button
                onClick={() => { addToCart(product, quantity, { color: selectedColor, ...selectedOptions }); window.location.href = "/checkout"; }}
                className={`w-full font-extrabold py-3.5 px-6 rounded-2xl text-sm transition-colors ${isDark ? "bg-slate-700 hover:bg-slate-600 text-white" : "bg-slate-900 hover:bg-slate-800 text-white"}`}
              >
                Buy It Now
              </button>
            </div>

            {/* Guarantees */}
            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t text-[11px] font-bold ${isDark ? "border-slate-700 text-slate-400" : "border-slate-100 text-slate-500"}`}>
              <div className="flex items-center gap-2"><Truck className="w-4.5 h-4.5 text-[#D4AF37] shrink-0" />Free Shipping Eligible</div>
              <div className="flex items-center gap-2"><ShieldCheck className="w-4.5 h-4.5 text-[#D4AF37] shrink-0" />2-Year Full Warranty</div>
              <div className="flex items-center gap-2"><RotateCcw className="w-4.5 h-4.5 text-[#D4AF37] shrink-0" />30-Day Easy Returns</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <section className="mt-20">
          <div className={`flex border-b mb-8 ${isDark ? "border-slate-700" : "border-slate-200"}`}>
            {["description", "specs"].map((tab: string) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`pb-4 px-6 text-sm font-extrabold tracking-tight transition-colors border-b-2 capitalize cursor-pointer ${
                  activeTab === tab ? "border-[#0057FF] text-[#0057FF]" : `border-transparent ${subtext} hover:text-[#0057FF]`
                }`}>
                {tab === "description" ? "Description & Overview" : "Technical Specifications"}
              </button>
            ))}
          </div>

          <div className={`rounded-3xl p-6 sm:p-10 border ${cardBg}`}>
            {activeTab === "description" ? (
              <div className={`text-sm leading-relaxed space-y-4 ${subtext}`}>
                <p>{product.description}</p>
                <p>Every aspect of the {product.name} is engineered for peak utility. Crafted with hand-selected premium materials, this electronic masterpiece matches modern aesthetics while delivering custom performance.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                  {[
                    { title: "Designed for Daily Performance", desc: "Optimized for long-term usage, custom configurations, and streamlined utility. Experience premium consumer electronics." },
                    { title: "Quality Backed by Standards", desc: "Every product undergoes rigorous internal checks and calibration. Backed by a full 2-year replacement warranty." },
                  ].map(({ title, desc }) => (
                    <div key={title} className={`rounded-2xl p-5 border ${isDark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-100"}`}>
                      <h4 className={`font-extrabold mb-2 text-sm ${text}`}>{title}</h4>
                      <p className="text-xs leading-relaxed">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className={`border-b text-[10px] font-extrabold uppercase tracking-wider ${isDark ? "border-slate-700 text-slate-500" : "border-slate-100 text-slate-400"}`}>
                      <th className="py-3 px-4">Specification</th>
                      <th className="py-3 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className={`font-semibold divide-y ${isDark ? "divide-slate-700/50 text-slate-300" : "divide-slate-50 text-slate-600"}`}>
                    {product.specs ? Object.entries(product.specs).map(([key, val]) => (
                      <tr key={key} className={isDark ? "hover:bg-slate-800/50" : "hover:bg-slate-50/50"}>
                        <td className={`py-3.5 px-4 font-bold ${text}`}>{key}</td>
                        <td className="py-3.5 px-4">{val as any}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={2} className="py-4 text-center text-slate-400">No specifications available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-[10px] font-black uppercase text-[#0057FF] tracking-widest flex items-center gap-1.5 mb-2">
                  <TrendingUp className="w-4 h-4" /> Recommendation Bundle
                </span>
                <h3 className={`text-2xl font-black tracking-tight ${text}`}>Frequently Bought Together</h3>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((prod: any) => <ProductCard key={prod.id} product={prod} />)}
            </div>
          </section>
        )}

      </main>
      <Footer />
    </div>
  );
}
