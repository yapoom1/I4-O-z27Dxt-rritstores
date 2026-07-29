import { Suspense } from "react";
import CheckoutClient from "./page-client";

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#090d16]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-[#0057FF] border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading checkout...</p>
        </div>
      </div>
    }>
      <CheckoutClient />
    </Suspense>
  );
}
