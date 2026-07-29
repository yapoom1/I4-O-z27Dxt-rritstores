"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { Product } from "@/types";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client/react";
import {
  GET_PRODUCTS,
  GET_ME,
  GET_MY_CART,
  ADD_TO_CART,
  UPDATE_CART_ITEM,
  REMOVE_FROM_CART,
  CLEAR_CART,
  LOGIN_WITH_PASSWORD,
  SEND_OTP,
  LOGIN_WITH_OTP,
  GET_CATEGORIES
} from "@/graphql/queries";
import { normalizeProduct, normalizeCategory } from "@/utils/normalizers";
import { client } from "@/lib/apolloClient";


export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor: string;
  selectedStorage?: string;
  selectedSwitches?: string;
  selectedRamSsl?: string;
  [key: string]: any;
}

interface StoreContextType {
  // Auth State
  user: any | null;
  userLoading: boolean;
  login: (emailOrMobile: string, password: string) => Promise<any>;
  sendOtp: (mobilenumber: string) => Promise<any>;
  loginWithOtp: (mobilenumber: string, otp: string) => Promise<any>;
  logout: () => void;
  refetchUser: () => Promise<void>;


  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, options: Record<string, string>) => void;
  removeFromCart: (productId: string, options: Record<string, string>) => void;
  updateCartQuantity: (productId: string, options: Record<string, string>, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  freeShippingThreshold: number;
  isFreeShippingEligible: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  refetchCartData: () => Promise<void>;

  // Wishlist
  wishlist: Product[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;

  // Save For Later
  savedForLater: CartItem[];
  saveForLater: (productId: string, options: Record<string, string>) => void;
  moveToCart: (item: CartItem) => void;
  removeFromSaved: (productId: string, options: Record<string, string>) => void;

  // Compare
  compareList: Product[];
  toggleCompare: (product: Product) => void;
  isInCompare: (productId: string) => boolean;
  clearCompare: () => void;
  isCompareOpen: boolean;
  setIsCompareOpen: (open: boolean) => void;

  // Recently Viewed
  recentlyViewed: Product[];
  addToRecentlyViewed: (product: Product) => void;

  // Quick View
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchSuggestions: Product[];

  // Checkout
  checkoutPromoCode: string;
  setCheckoutPromoCode: (code: string) => void;
  checkoutStep: "cart" | "checkout" | "success";
  setCheckoutStep: (step: "cart" | "checkout" | "success") => void;

  // Theme
  theme: "light" | "dark";
  toggleTheme: () => void;

  // Back in Stock
  backInStockProduct: Product | null;
  setBackInStockProduct: (product: Product | null) => void;

  // Dynamic products & categories list
  productsList: Product[];
  categoriesList: any[];
  productsLoading: boolean;
  categoriesLoading: boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [savedForLater, setSavedForLater] = useState<CartItem[]>([]);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<Product[]>([]);
  const [checkoutPromoCode, setCheckoutPromoCode] = useState("");
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "checkout" | "success">("cart");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [isMounted, setIsMounted] = useState(false);
  const [backInStockProduct, setBackInStockProduct] = useState<Product | null>(null);

  const freeShippingThreshold = 150;

  // GraphQL hooks
  const [fetchMe] = useLazyQuery(GET_ME, { fetchPolicy: "network-only" });
  const [fetchCart] = useLazyQuery(GET_MY_CART, { fetchPolicy: "network-only" });
  
  const [loginMutation] = useMutation(LOGIN_WITH_PASSWORD);
  const [sendOtpMutation] = useMutation(SEND_OTP);
  const [loginWithOtpMutation] = useMutation(LOGIN_WITH_OTP);
  
  const [addToCartMutation] = useMutation(ADD_TO_CART, {
    refetchQueries: [{ query: GET_MY_CART }]
  });
  const [updateCartItemMutation] = useMutation(UPDATE_CART_ITEM, {
    refetchQueries: [{ query: GET_MY_CART }]
  });
  const [removeFromCartMutation] = useMutation(REMOVE_FROM_CART, {
    refetchQueries: [{ query: GET_MY_CART }]
  });
  const [clearCartMutation] = useMutation(CLEAR_CART, {
    refetchQueries: [{ query: GET_MY_CART }]
  });

  // Normalizer helper for backend cart
  const syncBackendCart = useCallback((dbCart: any) => {
    console.log("[CartFlow] syncBackendCart called with data:", dbCart);
    if (!dbCart || !dbCart.items) {
      setCart([]);
      console.log("[CartFlow] Cart state set to empty list");
      return;
    }
    const normalized = dbCart.items.map((item: any) => ({
      product: normalizeProduct(item.product),
      quantity: item.quantity,
      selectedColor: item.product.colors?.[0] || "Midnight Black",
      selectedStorage: "",
      selectedSwitches: "",
      selectedRamSsl: "",
    }));
    setCart(normalized);
    console.log("[CartFlow] Cart state updated to normalized list:", normalized);
  }, []);

  const refetchCartData = useCallback(async () => {
    if (localStorage.getItem("accessToken")) {
      try {
        console.log("[CartFlow] refetchCartData fetching cart from network...");
        const { data: cartData } = await fetchCart();
        console.log("[CartFlow] refetchCartData fetchCart response:", cartData);
        if ((cartData as any)?.myCart) {
          syncBackendCart((cartData as any).myCart);
        }
      } catch (e) {
        console.error("Error refetching cart", e);
      }
    }
  }, [fetchCart, syncBackendCart]);

  // Sync Guest Cart items to Backend
  const syncGuestCartToBackend = useCallback(async () => {
    const localCart = [...cart];
    console.log("[CartFlow] syncGuestCartToBackend started. Local Cart items count:", localCart.length);
    if (localCart.length > 0) {
      for (const item of localCart) {
        const resolvedId = getUuid(item.product.id);
        try {
          console.log("[CartFlow] Syncing guest item to backend:", {
            inputProductId: item.product.id,
            resolvedProductId: resolvedId,
            quantity: item.quantity
          });
          await addToCartMutation({
            variables: { productId: resolvedId, quantity: item.quantity }
          });
        } catch (e) {
          console.error("Error syncing local item to backend cart", e);
        }
      }
      localStorage.removeItem("rrit_cart");
    }
    const { data: cartData } = await fetchCart();
    console.log("[CartFlow] fetchCart response after guest cart sync:", cartData);
    if ((cartData as any)?.myCart) {
      syncBackendCart((cartData as any).myCart);
    }
  }, [cart, addToCartMutation, fetchCart, syncBackendCart]);

  // Load user profile and cart on mount
  useEffect(() => {
    setIsMounted(true);

    const load = <T,>(key: string, fallback: T): T => {
      try {
        const s = localStorage.getItem(key);
        return s ? JSON.parse(s) : fallback;
      } catch {
        return fallback;
      }
    };

    setWishlist(load("rrit_wishlist", []));
    setSavedForLater(load("rrit_saved", []));
    setCompareList(load("rrit_compare", []));
    setRecentlyViewed(load("rrit_recent", []));

    const savedTheme = localStorage.getItem("rrit_theme") as "light" | "dark" | null;
    const initTheme = savedTheme ?? "dark";
    setTheme(initTheme);
    document.documentElement.classList.toggle("dark", initTheme === "dark");

    const loadUserAndCart = async () => {
      const token = localStorage.getItem("accessToken");
      if (token) {
        try {
          const { data } = await fetchMe();
          if ((data as any)?.me) {
            setUser((data as any).me);
            const { data: cartData } = await fetchCart();
            if ((cartData as any)?.myCart) {
              syncBackendCart((cartData as any).myCart);
            }
          } else {
            setUser(null);
            setCart(load("rrit_cart", []));
          }
        } catch {
          setUser(null);
          setCart(load("rrit_cart", []));
        }
      } else {
        setUser(null);
        setCart(load("rrit_cart", []));
      }
      setUserLoading(false);
    };

    loadUserAndCart();
  }, [fetchMe, fetchCart, syncBackendCart]);

  // Persist guest states
  useEffect(() => {
    if (isMounted && !user) {
      localStorage.setItem("rrit_cart", JSON.stringify(cart));
    }
  }, [cart, isMounted, user]);

  useEffect(() => {
    if (isMounted) localStorage.setItem("rrit_wishlist", JSON.stringify(wishlist));
  }, [wishlist, isMounted]);

  useEffect(() => {
    if (isMounted) localStorage.setItem("rrit_saved", JSON.stringify(savedForLater));
  }, [savedForLater, isMounted]);

  useEffect(() => {
    if (isMounted) localStorage.setItem("rrit_compare", JSON.stringify(compareList));
  }, [compareList, isMounted]);

  useEffect(() => {
    if (isMounted) localStorage.setItem("rrit_recent", JSON.stringify(recentlyViewed));
  }, [recentlyViewed, isMounted]);

  // Handle automatic logout on token expiration event
  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null);
      setCart([]);
      client.clearStore();
    };
    window.addEventListener("auth-expired", handleAuthExpired);
    return () => window.removeEventListener("auth-expired", handleAuthExpired);
  }, []);

  const isLh = useMemo(() => {
    return !!(typeof window !== "undefined" &&
      typeof navigator !== "undefined" &&
      (/Lighthouse|Chrome-Lighthouse|PageSpeed|HeadlessChrome/i.test(navigator.userAgent) || 
       navigator.webdriver || 
       (window.location.search && window.location.search.indexOf('lighthouse=true') !== -1)));
  }, []);

  const { data: allProdsData, loading: productsLoading } = useQuery(GET_PRODUCTS, {
    skip: typeof window === "undefined"
  });
  const { data: catData, loading: categoriesLoading } = useQuery(GET_CATEGORIES, {
    skip: typeof window === "undefined"
  });

  const productsList = useMemo(() => {
    return (allProdsData as any)?.products ? (allProdsData as any).products.map(normalizeProduct) : [];
  }, [allProdsData]);

  const categoriesList = useMemo(() => {
    const cats = (catData as any)?.categories ? (catData as any).categories.map(normalizeCategory) : [];
    // Calculate dynamic counts from products list
    cats.forEach((cat: any) => {
      const matchCount = productsList.filter((p: any) => p.category === cat.id || p.category === cat.sku).length;
      if (matchCount > 0 || cat.count === 0) {
        cat.count = matchCount;
      }
    });
    return cats;
  }, [catData, productsList]);

  // Search suggestions
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchSuggestions((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    if (productsList.length === 0) {
      setSearchSuggestions((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    const q = searchQuery.toLowerCase();
    const filtered = productsList.filter(
      (p: any) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
    const sliced = filtered.slice(0, 5);
    setSearchSuggestions((prev) => {
      if (prev.length === sliced.length && prev.every((item, i) => item.id === sliced[i].id)) {
        return prev;
      }
      return sliced;
    });
  }, [searchQuery, productsList]);

  // ── AUTHENTICATION ─────────────────────────────────────────
  const login = useCallback(async (emailOrMobile: string, password: string) => {
    const { data } = await loginMutation({
      variables: { emailOrMobile, password }
    });
    if ((data as any)?.loginWithPassword) {
      const payload = (data as any).loginWithPassword;
      localStorage.setItem("accessToken", payload.tokens.accessToken);
      localStorage.setItem("refreshToken", payload.tokens.refreshToken);
      setUser(payload.user);
      await syncGuestCartToBackend();
      return payload;
    }
    throw new Error("Invalid login credentials.");
  }, [loginMutation, syncGuestCartToBackend]);

  const sendOtp = useCallback(async (mobilenumber: string) => {
    const { data } = await sendOtpMutation({
      variables: { mobilenumber }
    });
    return (data as any)?.sendOtp;
  }, [sendOtpMutation]);

  const loginWithOtp = useCallback(async (mobilenumber: string, otp: string) => {
    const { data } = await loginWithOtpMutation({
      variables: { mobilenumber, otp }
    });
    if ((data as any)?.loginWithOtp) {
      const payload = (data as any).loginWithOtp;
      localStorage.setItem("accessToken", payload.tokens.accessToken);
      localStorage.setItem("refreshToken", payload.tokens.refreshToken);
      setUser(payload.user);
      await syncGuestCartToBackend();
      return payload;
    }
    throw new Error("Invalid OTP code.");
  }, [loginWithOtpMutation, syncGuestCartToBackend]);

  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
    setCart([]);
    client.clearStore();
  }, []);

  const refetchUser = useCallback(async () => {
    try {
      const { data } = await fetchMe();
      if ((data as any)?.me) {
        setUser((data as any).me);
      }
    } catch (e) {
      console.error("Error refetching user profile", e);
    }
  }, [fetchMe]);


  // ── CART ──────────────────────────────────────────────────
  const addToCart = useCallback(
    async (product: Product, quantity: number, options: Record<string, string>) => {
      const color = options.color || options.Color || (product.colors ? product.colors[0] : "");
      const storage =
        options.storage ||
        options.Storage ||
        (product.options?.find((o) => o.name === "Storage")?.values[0] ?? "");
      const switches =
        options.switches ||
        options.Switches ||
        (product.options?.find((o) => o.name === "Switches")?.values[0] ?? "");
      const ramSsl =
        options["ram/ssd"] ||
        options["RAM/SSD"] ||
        (product.options?.find((o) => o.name === "RAM/SSD")?.values[0] ?? "");

      const resolvedProductId = product.id;
      console.log("[CartFlow] addToCart action triggered.", {
        inputProductId: product.id,
        resolvedProductId,
        quantity,
        options
      });

      if (localStorage.getItem("accessToken")) {
        try {
          console.log("[CartFlow] Executing addToCart mutation...");
          const res = await addToCartMutation({
            variables: { productId: resolvedProductId, quantity }
          });
          console.log("[CartFlow] addToCart mutation response:", res);

          console.log("[CartFlow] Fetching updated backend cart...");
          const { data: cartData } = await fetchCart();
          console.log("[CartFlow] fetchCart response after mutation:", cartData);

          if ((cartData as any)?.myCart) {
            syncBackendCart((cartData as any).myCart);
          }
        } catch (e) {
          console.error("Error adding item to backend cart", e);
        }
      } else {
        setCart((prev) => {
          const idx = prev.findIndex(
            (i) =>
              i.product.id === resolvedProductId &&
              i.selectedColor === color &&
              i.selectedStorage === storage &&
              i.selectedSwitches === switches &&
              i.selectedRamSsl === ramSsl
          );

          if (idx > -1) {
            const next = [...prev];
            next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
            return next;
          }
          return [
            ...prev,
            {
              product: { ...product, id: resolvedProductId },
              quantity,
              selectedColor: color,
              selectedStorage: storage,
              selectedSwitches: switches,
              selectedRamSsl: ramSsl
            }
          ];
        });
      }
      setIsCartOpen(true);
    },
    [addToCartMutation, fetchCart, syncBackendCart, cart]
  );

  const removeFromCart = useCallback(
    async (productId: string, options: Record<string, string>) => {
      const resolvedProductId = productId;
      console.log("[CartFlow] removeFromCart action triggered. Product ID:", productId, "Resolved:", resolvedProductId);

      if (localStorage.getItem("accessToken")) {
        try {
          console.log("[CartFlow] Executing removeFromCart mutation...");
          const res = await removeFromCartMutation({
            variables: { productId: resolvedProductId }
          });
          console.log("[CartFlow] removeFromCart mutation response:", res);

          console.log("[CartFlow] Fetching updated backend cart...");
          const { data: cartData } = await fetchCart();
          console.log("[CartFlow] fetchCart response after mutation:", cartData);

          if ((cartData as any)?.myCart) {
            syncBackendCart((cartData as any).myCart);
          }
        } catch (e) {
          console.error("Error removing item from backend cart", e);
        }
      } else {
        setCart((prev) =>
          prev.filter(
            (i) =>
              !(
                i.product.id === resolvedProductId &&
                i.selectedColor === (options.selectedColor ?? "") &&
                i.selectedStorage === (options.selectedStorage ?? "") &&
                i.selectedSwitches === (options.selectedSwitches ?? "") &&
                i.selectedRamSsl === (options.selectedRamSsl ?? "")
              )
          )
        );
      }
    },
    [removeFromCartMutation, fetchCart, syncBackendCart]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, options: Record<string, string>, quantity: number) => {
      const resolvedProductId = productId;
      console.log("[CartFlow] updateCartQuantity action triggered. Product ID:", productId, "Resolved:", resolvedProductId, "Quantity:", quantity);

      if (quantity <= 0) {
        removeFromCart(resolvedProductId, options);
        return;
      }
      if (localStorage.getItem("accessToken")) {
        try {
          console.log("[CartFlow] Executing updateCartItem mutation...");
          const res = await updateCartItemMutation({
            variables: { productId: resolvedProductId, quantity }
          });
          console.log("[CartFlow] updateCartItem mutation response:", res);

          console.log("[CartFlow] Fetching updated backend cart...");
          const { data: cartData } = await fetchCart();
          console.log("[CartFlow] fetchCart response after mutation:", cartData);

          if ((cartData as any)?.myCart) {
            syncBackendCart((cartData as any).myCart);
          }
        } catch (e) {
          console.error("Error updating backend cart quantity", e);
        }
      } else {
        setCart((prev) =>
          prev.map((i) =>
            i.product.id === resolvedProductId &&
            i.selectedColor === (options.selectedColor ?? "") &&
            i.selectedStorage === (options.selectedStorage ?? "") &&
            i.selectedSwitches === (options.selectedSwitches ?? "") &&
            i.selectedRamSsl === (options.selectedRamSsl ?? "")
              ? { ...i, quantity }
              : i
          )
        );
      }
    },
    [updateCartItemMutation, fetchCart, syncBackendCart, removeFromCart]
  );

  const clearCart = useCallback(async () => {
    console.log("[CartFlow] clearCart action triggered.");
    if (localStorage.getItem("accessToken")) {
      try {
        console.log("[CartFlow] Executing clearCart mutation...");
        const res = await clearCartMutation();
        console.log("[CartFlow] clearCart mutation response:", res);

        console.log("[CartFlow] Fetching updated backend cart...");
        const { data: cartData } = await fetchCart();
        console.log("[CartFlow] fetchCart response after mutation:", cartData);

        if ((cartData as any)?.myCart) {
          syncBackendCart((cartData as any).myCart);
        }
      } catch (e) {
        console.error("Error clearing backend cart", e);
      }
    } else {
      setCart([]);
    }
  }, [clearCartMutation, fetchCart, syncBackendCart]);

  // ── SAVE FOR LATER ────────────────────────────────────────
  const saveForLater = useCallback(
    (productId: string, options: Record<string, string>) => {
      setCart((prev) => {
        const item = prev.find(
          (i) =>
            i.product.id === productId &&
            i.selectedColor === (options.selectedColor ?? "") &&
            i.selectedStorage === (options.selectedStorage ?? "")
        );
        if (item) {
          setSavedForLater((s) => [...s.filter((x) => x.product.id !== productId), item]);
          return prev.filter((i) => i.product.id !== productId);
        }
        return prev;
      });
    },
    []
  );

  const moveToCart = useCallback(
    (item: CartItem) => {
      setSavedForLater((prev) => prev.filter((i) => i.product.id !== item.product.id));
      addToCart(item.product, item.quantity, {
        color: item.selectedColor,
        storage: item.selectedStorage ?? "",
        switches: item.selectedSwitches ?? "",
        "ram/ssd": item.selectedRamSsl ?? ""
      });
    },
    [addToCart]
  );

  const removeFromSaved = useCallback((productId: string, _options: Record<string, string>) => {
    setSavedForLater((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  // ── WISHLIST ──────────────────────────────────────────────
  const toggleWishlist = useCallback((product: Product) => {
    setWishlist((prev) =>
      prev.some((i) => i.id === product.id)
        ? prev.filter((i) => i.id !== product.id)
        : [...prev, product]
    );
  }, []);

  const isInWishlist = useCallback((id: string) => wishlist.some((i) => i.id === id), [wishlist]);

  // ── COMPARE ───────────────────────────────────────────────
  const toggleCompare = useCallback((product: Product) => {
    setCompareList((prev) => {
      if (prev.some((i) => i.id === product.id)) return prev.filter((i) => i.id !== product.id);
      if (prev.length >= 3) return [...prev.slice(1), product]; // cap at 3, shift oldest
      return [...prev, product];
    });
    setIsCompareOpen(true);
  }, []);

  const isInCompare = useCallback((id: string) => compareList.some((i) => i.id === id), [compareList]);
  const clearCompare = useCallback(() => {
    setCompareList([]);
    setIsCompareOpen(false);
  }, []);

  // ── RECENTLY VIEWED ───────────────────────────────────────
  const addToRecentlyViewed = useCallback((product: Product) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((i) => i.id !== product.id);
      return [product, ...filtered].slice(0, 8);
    });
  }, []);

  // ── THEME ─────────────────────────────────────────────────
  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("rrit_theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  }, [theme]);

  // ── COMPUTED ──────────────────────────────────────────────
  const cartTotal = cart.reduce((t, i) => t + i.product.price * i.quantity, 0);
  const cartCount = cart.reduce((c, i) => c + i.quantity, 0);
  const isFreeShippingEligible = cartTotal >= freeShippingThreshold;

  const contextValue = useMemo(() => ({
    user,
    userLoading,
    login,
    sendOtp,
    loginWithOtp,
    logout,
    refetchUser,

    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartTotal,
    cartCount,
    freeShippingThreshold,
    isFreeShippingEligible,
    isCartOpen,
    setIsCartOpen,
    refetchCartData,
    wishlist,
    toggleWishlist,
    isInWishlist,
    savedForLater,
    saveForLater,
    moveToCart,
    removeFromSaved,
    compareList,
    toggleCompare,
    isInCompare,
    clearCompare,
    isCompareOpen,
    setIsCompareOpen,
    recentlyViewed,
    addToRecentlyViewed,
    quickViewProduct,
    setQuickViewProduct,
    searchQuery,
    setSearchQuery,
    searchSuggestions,
    checkoutPromoCode,
    setCheckoutPromoCode,
    checkoutStep,
    setCheckoutStep,
    theme,
    toggleTheme,
    backInStockProduct,
    setBackInStockProduct,
    productsList,
    categoriesList,
    productsLoading,
    categoriesLoading
  }), [
    user,
    userLoading,
    login,
    sendOtp,
    loginWithOtp,
    logout,
    refetchUser,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartTotal,
    cartCount,
    isFreeShippingEligible,
    isCartOpen,
    refetchCartData,
    wishlist,
    toggleWishlist,
    isInWishlist,
    savedForLater,
    saveForLater,
    moveToCart,
    removeFromSaved,
    compareList,
    toggleCompare,
    isInCompare,
    clearCompare,
    isCompareOpen,
    recentlyViewed,
    addToRecentlyViewed,
    quickViewProduct,
    searchQuery,
    searchSuggestions,
    checkoutPromoCode,
    checkoutStep,
    theme,
    toggleTheme,
    backInStockProduct,
    productsList,
    categoriesList,
    productsLoading,
    categoriesLoading
  ]);

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
};
