"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";
import { notFound } from "next/navigation";
import { Layers } from "lucide-react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";

const Footer = dynamic(() => import("@/components/Footer").then(m => m.Footer), { ssr: true });

interface CategoryClientProps {
  params: { id: string };
}

export default function CategoryClient({ params }: CategoryClientProps) {
  const { theme, productsList, categoriesList } = useStore();
  const isDark = theme === "dark";
  const categoryId = params.id;

  const category = categoriesList.find((c: any) => c.id === categoryId || c.sku === categoryId);

  const filtered = productsList.filter((p: any) => p.category === categoryId || p.category === category?.id);

  if (!category) notFound();

  const bg = isDark ? "bg-[#090d16]" : "bg-slate-50";
  const text = isDark ? "text-white" : "text-slate-900";
  const subtext = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div className={`min-h-screen flex flex-col ${bg}`}>
      <Header />

      {/* Category Hero */}
      <div className="bg-gradient-to-r from-[#0057FF] to-[#003399] py-14 px-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-white/5 translate-x-1/3 -translate-y-1/2" />
          <div className="absolute bottom-0 left-20 w-40 h-40 rounded-full bg-[#D4AF37]/10" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-xs font-extrabold text-[#D4AF37] uppercase tracking-widest">Category</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">{category.name}</h1>
          <p className="text-blue-100 text-sm mt-2">
            Showing {filtered.length} product{filtered.length !== 1 ? "s" : ""} in{" "}
            <span className="font-bold text-white">{category.name}</span>
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {filtered.length === 0 ? (
          <div className="text-center py-32">
            <h2 className={`text-xl font-extrabold mb-3 ${text}`}>No products found</h2>
            <p className={`text-sm ${subtext}`}>Check back soon for new arrivals in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((product: any, i: number) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <ProductCard product={product} priority={i < 2} />
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
