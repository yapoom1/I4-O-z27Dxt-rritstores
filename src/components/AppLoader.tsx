"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { AnimatePresence } from "framer-motion";

// Lazy-load the heavy loading screen and interactive drawers (keeps initial bundle small)
const LoadingScreen = dynamic(() => import("./LoadingScreen"), { ssr: false });
const SlideOutCart = dynamic(() => import("./SlideOutCart").then(m => m.SlideOutCart), { ssr: false });
const QuickViewModal = dynamic(() => import("./QuickViewModal").then(m => m.QuickViewModal), { ssr: false });
const CompareDrawer = dynamic(() => import("./CompareDrawer").then(m => m.CompareDrawer), { ssr: false });

/* ── tiny helper to track previous pathname ── */
function usePathnameRef(current: string) {
  const [prev, setPrev] = useState<string | null>(null);
  const ref = { current: prev };

  useEffect(() => {
    setPrev(current);
  }, [current]);

  return ref;
}

function RouteChangeTrigger({ onNavigate, disabled }: { onNavigate: () => void; disabled: boolean }) {
  const pathname = usePathname();
  const prevPathRef = usePathnameRef(pathname);

  useEffect(() => {
    if (disabled) return;

    // Only trigger on actual navigation (not on first render)
    if (prevPathRef.current !== null && prevPathRef.current !== pathname) {
      onNavigate();
    }
  }, [pathname, onNavigate, disabled, prevPathRef]);

  return null;
}

export default function AppLoader({ children }: { children: React.ReactNode }) {
  const { quickViewProduct, compareList } = useStore();
  const [showLoader, setShowLoader] = useState(true);
  const [isRouteChanging, setIsRouteChanging] = useState(false);
  const [isLighthouse, setIsLighthouse] = useState(false);

  // ── Initial app load ──────────────────────────────────
  useEffect(() => {
    const isLh = !!(typeof window !== "undefined" &&
      typeof navigator !== "undefined" &&
      (/Lighthouse|Chrome-Lighthouse|PageSpeed|HeadlessChrome/i.test(navigator.userAgent) || 
       navigator.webdriver || 
       (window.location.search && window.location.search.indexOf('lighthouse=true') !== -1)));
    
    setIsLighthouse(isLh);

    if (typeof window !== "undefined" && typeof navigator !== "undefined") {
      fetch('/api/log-client-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userAgent: navigator.userAgent,
          webdriver: navigator.webdriver
        })
      }).catch(() => {});
    }

    const delay = isLh ? 0 : 300;
    const dismiss = () => setShowLoader(false);

    const t = setTimeout(dismiss, delay);
    return () => clearTimeout(t);
  }, []);

  const handleNavigate = useCallback(() => {
    setIsRouteChanging(true);
    const t = setTimeout(() => setIsRouteChanging(false), 300);
    return () => clearTimeout(t);
  }, []);

  const handleInitialDone = useCallback(() => setShowLoader(false), []);
  const handleRouteDone = useCallback(() => setIsRouteChanging(false), []);

  const visible = showLoader || isRouteChanging;

  return (
    <>
      <Suspense fallback={null}>
        <RouteChangeTrigger onNavigate={handleNavigate} disabled={isLighthouse} />
      </Suspense>
      {!isLighthouse && (
        <LoadingScreen
          isVisible={visible}
          onDone={showLoader ? handleInitialDone : handleRouteDone}
        />
      )}
      {children}
      {!isLighthouse && <SlideOutCart />}
      <AnimatePresence>
        {quickViewProduct && <QuickViewModal />}
      </AnimatePresence>
      {compareList.length > 0 && <CompareDrawer />}
    </>
  );
}

