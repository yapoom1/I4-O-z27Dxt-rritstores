"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import { useRouter } from "next/navigation";
import { Star, Heart, Eye, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export const ProductCard = React.memo<ProductCardProps>(({ product, priority = false }) => {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct, theme, user } = useStore();
  const router = useRouter();
  const isDark = theme === "dark";
  const [isHovered, setIsHovered] = useState(false);
  const isFavorite = isInWishlist(product.id);

  // State for selected variant image
  const [selectedImage, setSelectedImage] = useState<string>(product.image);
  // Determine selected color for addToCart options
  const selectedColor = product.variants?.find(v => v.image === selectedImage)?.color || (product.colors ? product.colors[0] : undefined);

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (!user) {
      alert("Please login to add items to your cart.");
      router.push("/account");
      return;
    }

    const options: Record<string, string> = {};
    if (selectedColor) options.color = selectedColor;
    // Preserve other option defaults (e.g., storage) if applicable
    product.options?.forEach((opt) => {
      // If this is the color option, we already set it above
      if (opt.name.toLowerCase() !== "color") {
        options[opt.name.toLowerCase()] = opt.values[0];
      }
    });
    addToCart(product, 1, options);
  };



  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
      className={`group relative border rounded-2xl p-4 flex flex-col justify-between h-full transition-all duration-300 ${
        isDark
          ? "bg-[#121824] border-slate-700/50 hover:border-[#0057FF]/40 hover:shadow-[0_10px_30px_-10px_rgba(0,87,255,0.2)]"
          : "bg-white border-slate-100 hover:shadow-[0_10px_30px_-10px_rgba(0,87,255,0.12)]"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Badges */}
      <div className="absolute left-4 top-4 z-10 flex flex-col gap-1.5 items-start">
        {discountPercent > 0 && (
          <span className="bg-[#D4AF37] text-slate-900 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
            -{discountPercent}%
          </span>
        )}
        {product.tag && (
          <span className="bg-[#0057FF] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
            {product.tag}
          </span>
        )}
      </div>

      {/* Wishlist */}
      <button
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product); }}
        className={`absolute right-2 top-2 z-10 p-1.5 rounded-full border transition-all after:absolute after:inset-[-8px] after:content-[''] ${
          isFavorite
            ? "border-red-200 bg-red-50 text-red-500 hover:bg-red-100"
            : isDark
            ? "border-slate-600 bg-slate-800/80 text-slate-400 hover:text-white"
            : "border-slate-100 bg-white/80 text-slate-400 hover:text-slate-600"
        }`}
        aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
      </button>

      {/* Image */}
      <Link href={`/product/${product.id}`} className={`block relative w-full h-48 sm:h-52 rounded-xl overflow-hidden mb-4 cursor-pointer ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
        <Image src={selectedImage} alt={product.name} width={240} height={240}
            decoding="async"
            priority={priority}
            sizes="240px"
            className={`w-full h-full object-contain p-4 transition-all duration-500 absolute inset-0 ${isHovered ? "opacity-0 scale-95" : "opacity-100 scale-100"}`} />
        <Image src={product.hoverImage || product.image} alt={product.name} width={240} height={240}
            loading="lazy"
            decoding="async"
            sizes="240px"
            className={`w-full h-full object-contain p-4 transition-all duration-500 absolute inset-0 ${isHovered ? "opacity-100 scale-105" : "opacity-0 scale-100"}`} />
        <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickViewProduct(product); }}
            className="p-3 bg-white text-slate-800 hover:text-[#0057FF] rounded-full shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all hover:scale-105 relative after:absolute after:inset-[-3px] after:content-['']"
            aria-label="Quick view product"
          >
            <Eye className="w-4.5 h-4.5" />
          </button>
        </div>
      </Link>

      <div className="px-1">
        <span className={`text-[10px] font-bold ${isDark ? "text-[#0057FF]" : "text-[#0046CC]"} uppercase tracking-widest bg-blue-50 px-2.5 py-0.5 rounded-full inline-block mb-2.5`}>
          {product.category}
        </span>
        <Link href={`/product/${product.id}`} className="block">
          <h3 className={`font-bold text-sm leading-snug truncate hover:text-[#0057FF] transition-colors mb-1.5 ${isDark ? "text-white" : "text-slate-900"}`}>
            {product.name}
          </h3>
        </Link>
          {/* Color Swatches */}
          {product.variants?.length ? (
            <div className="flex mt-2 space-x-2">
              {product.variants.map((variant) => (
                <button
                  key={variant.color}
                  type="button"
                  className={`w-5 h-5 rounded-full border-2 ${selectedImage === variant.image ? "border-[#0057FF]" : "border-transparent"}`}
                  style={{ backgroundColor: variant.colorCode }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImage(variant.image);
                  }}
                  aria-label={variant.color}
                />
              ))}
            </div>
          ) : product.colors?.length ? (
            <div className="flex mt-2 space-x-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className="w-5 h-5 rounded-full border-2 border-transparent"
                  // No specific color code, fallback to grey
                  style={{ backgroundColor: "#ccc" }}
                  aria-label={color}
                />
              ))}
            </div>
          ) : null}

        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3.5 h-3.5 fill-current ${i < Math.floor(product.rating) ? "text-[#D4AF37]" : isDark ? "text-slate-700" : "text-slate-200"}`} />
            ))}
          </div>
          <span className={`text-[11px] font-bold ${isDark ? "text-slate-400" : "text-slate-600"}`}>{product.rating}</span>
          <span className={`text-[10px] ${isDark ? "text-slate-400" : "text-slate-600"}`}>({product.reviewsCount})</span>
        </div>
      </div>

      {/* Price + Add */}
      <div className={`mt-2 pt-3 border-t flex items-center justify-between ${isDark ? "border-slate-700/50" : "border-slate-50"}`}>
        <div>
          <span className={`text-base font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>₹{product.price}</span>
          {product.originalPrice && <span className="text-xs text-slate-400 line-through ml-1">₹{product.originalPrice}</span>}
        </div>
        <button
          onClick={handleAddToCart}
          className="bg-[#0057FF] hover:bg-[#0046CC] text-white text-xs font-bold py-2 px-3 sm:px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-sm hover:shadow-[0_8px_20px_-8px_rgba(0,87,255,0.5)]"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>
    </motion.div>
  );
});

ProductCard.displayName = "ProductCard";
