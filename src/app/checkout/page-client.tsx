"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client/react";
import {
  GET_MY_ADDRESSES,
  DELIVERY_QUOTES,
  SELECT_DELIVERY_OPTION,
  CHECKOUT_CART,
  CREATE_USER_ADDRESS,
  GET_MY_CART,
  INITIATE_ONLINE_PAYMENT,
  VERIFY_ONLINE_PAYMENT,
  APPLY_COUPON_TO_CART,
  REMOVE_COUPON_FROM_CART,
} from "@/graphql/queries";
import { CheckCircle2, CreditCard, Lock, ShieldCheck, ShoppingBag, ArrowLeft, Loader2, MapPin, Truck, Plus, Banknote } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";

const Footer = dynamic(() => import("@/components/Footer").then(m => m.Footer), { ssr: true });

export default function CheckoutClient() {
  const {
    user, userLoading, cart, cartTotal,
    clearCart, theme, refetchCartData
  } = useStore();

  const isDark = theme === "dark";
  const [loading, setLoading] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);

  // Address and Shipping choice states
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [selectedService, setSelectedService] = useState<string>("");
  const [deliveryOptions, setDeliveryOptions] = useState<any[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Inline address form (if user has no saved addresses)
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    customerName: "",
    phoneNumber: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    pincode: "",
    state: "",
    district: "",
    isPrimary: true
  });

  // Card details
  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "COD">("CARD");
  const [cardDetails, setCardDetails] = useState({
    cardName: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvc: ""
  });

  // Queries & Mutations
  const { data: addrData, refetch: refetchAddresses } = useQuery(GET_MY_ADDRESSES, {
    skip: !user,
  });

  const { data: cartData, refetch: refetchBackendCart } = useQuery(GET_MY_CART, {
    skip: !user,
  });

  const [fetchQuotes, { loading: loadingQuotes }] = useLazyQuery(DELIVERY_QUOTES, {
    fetchPolicy: "network-only"
  });

  const [selectDeliveryMutation] = useMutation(SELECT_DELIVERY_OPTION);
  const [checkoutCartMutation] = useMutation(CHECKOUT_CART);
  const [createUserAddress] = useMutation(CREATE_USER_ADDRESS);
  const [initiateOnlinePaymentMutation] = useMutation(INITIATE_ONLINE_PAYMENT);
  const [verifyOnlinePayment] = useMutation(VERIFY_ONLINE_PAYMENT);
  const [applyCouponMutation] = useMutation(APPLY_COUPON_TO_CART);
  const [removeCouponMutation] = useMutation(REMOVE_COUPON_FROM_CART);

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponResult, setCouponResult] = useState<any>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const router = useRouter();

  // Handle Razorpay Redirect Callback
  useEffect(() => {
    const razorpayPaymentId = searchParams.get("razorpay_payment_id");
    const razorpayOrderId = searchParams.get("razorpay_order_id");
    const razorpaySignature = searchParams.get("razorpay_signature");

    // IMPORTANT: Wait until userLoading is false. Even though Apollo reads the
    // token directly from localStorage, the backend's context resolver needs
    // tenant_id (resolved from the request host). If the user hasn't loaded yet
    // we may be in a transient state. Also ensures we don't fire multiple times.
    if (userLoading) {
      console.log("[PaymentVerify] Waiting for userLoading to complete before verifying...");
      return;
    }

    if (razorpayPaymentId && razorpayOrderId && razorpaySignature && !orderCompleted) {
      console.log("[PaymentVerify] Razorpay redirect detected. Initiating verification...", {
        razorpayPaymentId,
        razorpayOrderId,
        razorpaySignature: razorpaySignature.substring(0, 16) + "...",
        userLoaded: !!user,
      });
      setLoading(true);
      verifyOnlinePayment({
        variables: {
          razorpayPaymentId,
          razorpayOrderId,
          razorpaySignature,
        },
      })
        .then((res: any) => {
          const { data, errors } = res;
          if (errors && errors.length > 0) {
            console.error("[PaymentVerify] GraphQL errors:", errors);
            alert(errors[0]?.message || "Payment verification failed. Please contact support.");
            setLoading(false);
            return;
          }
          const completedOrder = (data as any)?.verifyOnlinePayment;
          console.log("[PaymentVerify] verifyOnlinePayment response:", completedOrder);
          if (completedOrder?.id) {
            setCreatedOrder(completedOrder);
            setOrderCompleted(true);
            clearCart();
            // Clear the URL params so a refresh doesn't re-verify
            router.replace("/checkout");
          } else {
            console.error("[PaymentVerify] No order returned from verifyOnlinePayment. Data:", data);
            alert("Payment was received but order confirmation failed. Please contact support with your payment ID: " + razorpayPaymentId);
            setLoading(false);
          }
        })
        .catch((err) => {
          console.error("[PaymentVerify] Mutation catch error:", err);
          alert(err.message || "Payment verification failed. Please contact support.");
          setLoading(false);
        });
    }
  }, [searchParams, orderCompleted, userLoading, user, clearCart, verifyOnlinePayment, router]);


  // Load quotes when address is selected
  useEffect(() => {
    const getQuotes = async () => {
      if (selectedAddressId) {
        try {
          const { data } = await fetchQuotes({ variables: { addressId: selectedAddressId } });
          const quotes = (data as any)?.deliveryQuotes;
          if (quotes) {
            setDeliveryOptions(quotes);
            
            // If selectedService matches one of the quotes, do not call selectDeliveryMutation
            if (selectedService && quotes.some((q: any) => q.serviceName === selectedService)) {
              // Selection matches, do not trigger redundant mutations or refetches
            } else if (quotes.length > 0) {
              const defaultService = quotes[0].serviceName;
              setSelectedService(defaultService);
              await selectDeliveryMutation({
                variables: {
                  addressId: selectedAddressId,
                  serviceName: defaultService
                }
              });
              refetchBackendCart();
              refetchCartData();
            }
          }
        } catch (e) {
          console.error("Error loading delivery quotes", e);
        }
      }
    };
    getQuotes();
  }, [selectedAddressId, fetchQuotes, selectDeliveryMutation, refetchBackendCart, refetchCartData, selectedService]);

  // If user has saved addresses, initialize the selected address and service on load from backend cart details (enables persistence)
  useEffect(() => {
    if (isInitialized) return;

    const hasAddresses = (addrData as any)?.myAddresses && (addrData as any).myAddresses.length > 0;
    const cartLoaded = (cartData as any)?.myCart !== undefined;

    if (hasAddresses && cartLoaded) {
      const myAddresses = (addrData as any).myAddresses;
      const cartAddrId = (cartData as any).myCart.deliveryAddressId;
      const cartService = (cartData as any).myCart.deliveryService;

      // Resolve Address
      let resolvedAddrId = "";
      if (cartAddrId && myAddresses.some((a: any) => a.id === cartAddrId)) {
        resolvedAddrId = cartAddrId;
      } else {
        const primary = myAddresses.find((a: any) => a.isPrimary);
        resolvedAddrId = primary ? primary.id : myAddresses[0].id;
      }
      setSelectedAddressId(resolvedAddrId);

      // Resolve Service
      if (cartService) {
        setSelectedService(cartService);
      }

      setIsInitialized(true);
    } else if (addrData && (addrData as any).myAddresses?.length === 0) {
      setShowAddressForm(true);
      setIsInitialized(true);
    }
  }, [addrData, cartData, isInitialized]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCardDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectService = async (serviceName: string) => {
    setSelectedService(serviceName);
    try {
      await selectDeliveryMutation({
        variables: {
          addressId: selectedAddressId,
          serviceName
        }
      });
      refetchBackendCart();
      refetchCartData();
    } catch (e) {
      console.error("Error font-end select service", e);
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await createUserAddress({
        variables: {
          input: {
            ...addrForm,
            isPrimary: true
          }
        }
      });
      if ((data as any)?.createUserAddress) {
        setShowAddressForm(false);
        refetchAddresses();
        setSelectedAddressId((data as any).createUserAddress.id);
      }
    } catch (err: any) {
      alert(err.message || "Failed to save address.");
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError(null);
    setCouponResult(null);
    try {
      const { data } = await applyCouponMutation({ variables: { code: couponCode.trim() } });
      const result = (data as any)?.applyCouponToCart;
      if (result?.isValid) {
        setCouponResult(result);
        refetchBackendCart();
        refetchCartData();
      } else {
        setCouponError(result?.errorMessage || "Invalid coupon code.");
      }
    } catch (err: any) {
      setCouponError(err.message || "Failed to apply coupon.");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = async () => {
    if (!couponCode.trim() && !couponResult) return;
    setCouponLoading(true);
    try {
      await removeCouponMutation({ variables: { code: couponCode.trim() } });
      setCouponResult(null);
      setCouponCode("");
      setCouponError(null);
      refetchBackendCart();
      refetchCartData();
    } catch (err: any) {
      setCouponError(err.message || "Failed to remove coupon.");
    } finally {
      setCouponLoading(false);
    }
  };


  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAddressId) {
      alert("Please select or add a shipping address.");
      return;
    }
    if (!selectedService) {
      alert("Please select a shipping delivery option.");
      return;
    }
    setLoading(true);

    if (paymentMethod === "CARD") {
      try {
        // 1. Load Razorpay script
        const isScriptLoaded = await loadRazorpayScript();
        if (!isScriptLoaded) {
          alert("Failed to load Razorpay SDK. Please check your internet connection.");
          setLoading(false);
          return;
        }

        // 2. Checkout cart first to create the order record
        const { data: checkoutData } = await checkoutCartMutation({
          variables: { paymentMethod: "ONLINE" }
        });
        const order = (checkoutData as any)?.checkoutCart;
        if (!order?.id) {
          throw new Error("Failed to create order. Please try again.");
        }

        // 3. Call backend to initiate Razorpay payment with the order ID
        const { data: initiateData } = await initiateOnlinePaymentMutation({
          variables: { orderId: order.id }
        });
        const rzOrder = (initiateData as any)?.initiateOnlinePayment;
        if (!rzOrder) {
          throw new Error("Failed to initiate payment with the server.");
        }

        // 3. Open Razorpay Checkout — using handler (no redirect, same session)
        const options = {
          key: rzOrder.key,
          amount: rzOrder.amount,
          currency: rzOrder.currency,
          name: rzOrder.name,
          description: "Cart checkout payment",
          order_id: rzOrder.orderId,
          // ✅ handler fires in the same browser session — no page reload,
          //    auth token stays intact, React state is preserved.
          handler: async function (response: any) {
            const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = response;
            console.log("[PaymentHandler] Payment success response:", {
              razorpay_payment_id,
              razorpay_order_id,
              razorpay_signature: razorpay_signature?.substring(0, 16) + "...",
            });
            setLoading(true);
            try {
              const res: any = await verifyOnlinePayment({
                variables: {
                  razorpayPaymentId: razorpay_payment_id,
                  razorpayOrderId: razorpay_order_id,
                  razorpaySignature: razorpay_signature,
                },
              });
              const { data, errors } = res;
              if (errors && errors.length > 0) {
                console.error("[PaymentHandler] Verification GraphQL errors:", errors);
                alert(errors[0]?.message || "Payment verification failed. Please contact support.");
                setLoading(false);
                return;
              }
              const completedOrder = (data as any)?.verifyOnlinePayment;
              console.log("[PaymentHandler] verifyOnlinePayment result:", completedOrder);
              if (completedOrder?.id) {
                setCreatedOrder(completedOrder);
                setOrderCompleted(true);
                clearCart();
              } else {
                console.error("[PaymentHandler] No order ID in response. Data:", data);
                alert(
                  "Payment received by Razorpay but order confirmation failed. " +
                  "Please contact support with payment ID: " + razorpay_payment_id
                );
                setLoading(false);
              }
            } catch (err: any) {
              console.error("[PaymentHandler] Verification catch error:", err);
              alert(err.message || "Payment verification failed. Please contact support.");
              setLoading(false);
            }
          },
          prefill: {
            name: user?.name || "",
            email: user?.email || "",
            contact: user?.mobilenumber || "",
          },
          theme: {
            color: "#0057FF",
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", function (response: any) {
          console.error("[PaymentHandler] Payment failed:", response.error);
          alert(response.error.description || "Payment failed. Please try again.");
          setLoading(false);
        });
        rzp.open();
        // Loading state will be cleared inside handler/payment.failed callback
      } catch (err: any) {
        alert(err.message || "Failed to initiate payment. Please try again.");
        setLoading(false);
      }
    } else {
      // COD Flow – checkoutCart with paymentMethod: "COD"
      try {
        const { data: checkoutData } = await checkoutCartMutation({
          variables: { paymentMethod: "COD" }
        });
        const order = (checkoutData as any)?.checkoutCart;
        if (order) {
          setCreatedOrder(order);
          setOrderCompleted(true);
          clearCart();
        }
      } catch (err: any) {
        alert(err.message || "Checkout failed. Please try again.");
      } finally {
        setLoading(false);
      }
    }
  };

  const bg = isDark ? "bg-[#090d16]" : "bg-slate-50";
  const cardBg = isDark ? "bg-[#121824] border-slate-700" : "bg-white border-slate-100";
  const text = isDark ? "text-white" : "text-slate-900";
  const subtext = isDark ? "text-slate-400" : "text-slate-600";
  const inputCls = `w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] focus:border-transparent transition-colors ${
    isDark
      ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500 focus:bg-slate-700"
      : "bg-slate-50 border-slate-200 text-slate-900 focus:bg-white"
  }`;
  const labelCls = `text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`;
  const sectionBg = `rounded-3xl p-6 shadow-sm space-y-4 border ${cardBg}`;

  if (userLoading) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center ${bg}`}>
        <Loader2 className="w-10 h-10 text-[#0057FF] animate-spin" />
      </div>
    );
  }

  // If user is not authenticated -> prompt login
  if (!user) {
    return (
      <div className={`min-h-screen flex flex-col ${bg}`}>
        <Header />
        <main className="flex-1 flex items-center justify-center py-20 px-4">
          <div className={`w-full max-w-md rounded-3xl border shadow-xl overflow-hidden p-8 text-center ${cardBg}`}>
            <ShoppingBag className="w-12 h-12 text-[#0057FF] mx-auto mb-4 animate-bounce" />
            <h2 className={`text-2xl font-black mb-2 ${text}`}>Authentication Required</h2>
            <p className={`text-xs mb-8 ${subtext}`}>You must log in to your account to complete checkout and track order deliveries.</p>
            <Link href="/account" className="w-full bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-3.5 px-6 rounded-xl text-sm text-center block transition-all shadow-md">
              Sign In or Sign Up
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Completed State
  if (orderCompleted && createdOrder) {
    return (
      <div className={`min-h-screen flex flex-col ${bg}`}>
        <Header />
        <main className={`flex-1 max-w-xl mx-auto px-4 py-20 text-center w-full`}>
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 15 }}
            className={`border rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col items-center ${cardBg}`}
          >
            <div className="w-16 h-16 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <span className="text-[10px] font-black uppercase text-[#D4AF37] tracking-widest bg-[#D4AF37]/10 px-3 py-1 rounded-full">
              {createdOrder.paymentStatus === 'PAID' ? 'Payment Successful' : 'Order Placed'}
            </span>
            <h1 className={`text-2xl sm:text-3xl font-black mt-4 tracking-tight ${text}`}>Thank you for your order!</h1>
            <p className={`text-xs mt-3 leading-relaxed max-w-sm ${subtext}`}>
              Your order has been received and is being processed. You will receive an email confirmation shortly.
            </p>
            <div className={`rounded-2xl p-5 border w-full mt-8 text-left space-y-2.5 text-xs font-semibold ${isDark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-100"}`}>
              {[
                { label: "Order Reference", value: `#${createdOrder.id.slice(0, 8).toUpperCase()}`, cls: `font-bold ${text}` },
                { label: "Estimated Delivery", value: "Standard Express Shipping", cls: "font-bold text-[#0057FF]" },
                { label: createdOrder.paymentStatus === 'PAID' ? "Paid Amount" : "Amount to be Paid", value: `$${createdOrder.grandTotal.toFixed(2)}`, cls: `font-black ${text}`, border: true },
              ].map(({ label, value, cls, border }) => (
                <div key={label} className={`flex justify-between ${border ? `border-t pt-2.5 mt-2.5 ${isDark ? "border-slate-700" : "border-slate-100"}` : ""}`}>
                  <span className={subtext}>{label}:</span>
                  <span className={cls}>{value}</span>
                </div>
              ))}
            </div>
            <Link href="/" className="w-full mt-8 bg-[#0057FF] hover:bg-[#0046CC] text-white font-extrabold py-3.5 px-6 rounded-2xl text-sm text-center block transition-colors shadow-lg">
              Continue Shopping
            </Link>
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  // Get active cart summary billing
  const billSummary = (cartData as any)?.myCart?.billSummary;
  const deliveryQuoteCost = billSummary?.deliveryFee || 0;
  const taxCost = billSummary?.tax || 0;
  const finalTotal = billSummary?.grandTotal || cartTotal;

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${bg}`}>
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 w-full">
        <Link href="/" className={`inline-flex items-center gap-1.5 text-xs font-bold hover:text-[#0057FF] transition-colors mb-6 ${subtext}`}>
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
        </Link>

        {cart.length === 0 ? (
          <div className={`text-center py-20 rounded-3xl max-w-md mx-auto px-6 border ${cardBg}`}>
            <div className="w-14 h-14 bg-blue-50 text-[#0057FF] flex items-center justify-center rounded-full mx-auto mb-4">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h2 className={`text-lg font-black ${text}`}>Your checkout cart is empty</h2>
            <p className={`text-xs mt-2 ${subtext}`}>Add items from our catalog to proceed with secure checkout.</p>
            <Link href="/" className="mt-6 inline-block bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-2.5 px-6 rounded-full text-xs">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Checkout Form */}
            <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
              
              {/* Shipping Address Selection */}
              <div className={sectionBg}>
                <h3 className={`font-extrabold text-sm border-b pb-3 uppercase tracking-wider flex items-center gap-2 ${isDark ? "border-slate-700 text-slate-200" : "border-slate-100 text-slate-900"}`}>
                  <span className="w-5 h-5 rounded-full bg-[#0057FF]/10 text-[#0057FF] text-[10px] font-black flex items-center justify-center">1</span>
                  Shipping Destination
                </h3>

                {showAddressForm ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Recipient Name</label>
                        <input
                          type="text"
                          required
                          value={addrForm.customerName}
                          onChange={(e) => setAddrForm({...addrForm, customerName: e.target.value})}
                          placeholder="Jane Doe"
                          autoComplete="name"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Contact Number</label>
                        <input
                          type="text"
                          required
                          value={addrForm.phoneNumber}
                          onChange={(e) => setAddrForm({...addrForm, phoneNumber: e.target.value})}
                          placeholder="9988776655"
                          autoComplete="tel"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Street Address Line 1</label>
                      <input
                        type="text"
                        required
                        value={addrForm.addressLine1}
                        onChange={(e) => setAddrForm({...addrForm, addressLine1: e.target.value})}
                        placeholder="House/Apt, street info"
                        autoComplete="address-line1"
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className={labelCls}>Pincode</label>
                        <input
                          type="text"
                          required
                          value={addrForm.pincode}
                          onChange={(e) => setAddrForm({...addrForm, pincode: e.target.value})}
                          placeholder="123456"
                          autoComplete="postal-code"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>District</label>
                        <input
                          type="text"
                          required
                          value={addrForm.district}
                          onChange={(e) => setAddrForm({...addrForm, district: e.target.value})}
                          placeholder="City/District"
                          autoComplete="address-level2"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>State</label>
                        <input
                          type="text"
                          required
                          value={addrForm.state}
                          onChange={(e) => setAddrForm({...addrForm, state: e.target.value})}
                          placeholder="State"
                          autoComplete="address-level1"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      {(addrData as any)?.myAddresses && (addrData as any).myAddresses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowAddressForm(false)}
                          className={`px-4 py-2 border rounded-xl text-xs font-bold ${isDark ? "border-slate-700 text-slate-300" : "border-slate-200 text-slate-600"}`}
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCreateAddress}
                        className="bg-[#0057FF] text-white px-4 py-2 rounded-xl text-xs font-bold"
                      >
                        Save & Use Address
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3">
                      {(addrData as any)?.myAddresses?.map((addr: any) => (
                        <div
                          key={addr.id}
                          onClick={() => setSelectedAddressId(addr.id)}
                          className={`border rounded-xl p-4 flex items-start gap-3 cursor-pointer transition-colors ${
                            selectedAddressId === addr.id
                              ? isDark ? "border-[#0057FF] bg-[#0057FF]/5" : "border-blue-500 bg-blue-50/50"
                              : isDark ? "border-slate-800 hover:border-slate-700" : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="addressSelect"
                            checked={selectedAddressId === addr.id}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="mt-1"
                            aria-label={`Select address for recipient ${addr.customerName}`}
                          />
                          <div>
                            <p className={`text-sm font-bold ${text}`}>{addr.customerName} &bull; <span className="text-xs font-normal">{addr.phoneNumber}</span></p>
                            <p className={`text-xs mt-1 leading-relaxed ${subtext}`}>
                              {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ""}, {addr.district}, {addr.state} - {addr.pincode}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(true)}
                      className="text-xs font-bold text-[#0057FF] hover:text-[#0046CC] flex items-center gap-1 mt-2 relative after:absolute after:inset-y-[-14px] after:inset-x-0 after:content-['']"
                    >
                      <Plus className="w-3.5 h-3.5" /> Ship to a different address
                    </button>
                  </div>
                )}
              </div>

              {/* Shipping Delivery Quote Selection */}
              <div className={sectionBg}>
                <h3 className={`font-extrabold text-sm border-b pb-3 uppercase tracking-wider flex items-center gap-2 ${isDark ? "border-slate-700 text-slate-200" : "border-slate-100 text-slate-900"}`}>
                  <span className="w-5 h-5 rounded-full bg-[#0057FF]/10 text-[#0057FF] text-[10px] font-black flex items-center justify-center">2</span>
                  Delivery Method
                </h3>
                
                {loadingQuotes ? (
                  <div className="py-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading shipping options...
                  </div>
                ) : deliveryOptions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3">
                    {deliveryOptions.map((opt) => (
                      <div
                        key={opt.serviceName}
                        onClick={() => handleSelectService(opt.serviceName)}
                        className={`border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors ${
                          selectedService === opt.serviceName
                            ? isDark ? "border-[#0057FF] bg-[#0057FF]/5" : "border-blue-500 bg-blue-50/50"
                            : isDark ? "border-slate-800 hover:border-slate-700" : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="serviceSelect"
                            checked={selectedService === opt.serviceName}
                            onChange={() => handleSelectService(opt.serviceName)}
                            aria-label={`Select shipping service ${opt.serviceName}`}
                          />
                          <div>
                            <p className={`text-sm font-bold ${text}`}>{opt.serviceName}</p>
                            <p className={`text-xs ${subtext}`}>Estimated Delivery: {opt.estimatedDays} days</p>
                          </div>
                        </div>
                        <span className={`text-sm font-extrabold ${text}`}>${opt.deliveryFee.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Please select a shipping address first to fetch delivery quotes.</p>
                )}
              </div>

              {/* Coupon Code */}
              <div className={sectionBg}>
                <h3 className={`font-extrabold text-sm border-b pb-3 uppercase tracking-wider flex items-center gap-2 ${isDark ? "border-slate-700 text-slate-200" : "border-slate-100 text-slate-900"}`}>
                  <span className="w-5 h-5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] text-[10px] font-black flex items-center justify-center">3</span>
                  Coupon / Promo Code
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    disabled={!!couponResult}
                    className={`flex-1 px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition-colors ${
                      isDark
                        ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500 disabled:opacity-50"
                        : "bg-slate-50 border-slate-200 text-slate-900 disabled:opacity-50"
                    }`}
                  />
                  {couponResult ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      disabled={couponLoading}
                      className="px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl text-xs transition-colors disabled:opacity-50"
                    >
                      {couponLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Remove"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="px-4 py-2.5 bg-[#D4AF37] hover:bg-[#B59328] text-slate-900 font-bold rounded-xl text-xs transition-colors disabled:opacity-50"
                    >
                      {couponLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply"}
                    </button>
                  )}
                </div>
                {couponError && (
                  <p className="text-xs text-red-400 font-semibold">{couponError}</p>
                )}
                {couponResult?.isValid && (
                  <div className={`rounded-xl p-3 border flex items-center gap-2 text-xs font-bold ${isDark ? "bg-[#D4AF37]/5 border-[#D4AF37]/20 text-[#D4AF37]" : "bg-amber-50 border-amber-200 text-amber-700"}`}>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Coupon applied! You saved ₹{couponResult.discountApplied?.toFixed(2)}
                  </div>
                )}
              </div>

              {/* Payment Method Selection + Details */}
              <div className={sectionBg}>
                <h3 className={`font-extrabold text-sm border-b pb-3 uppercase tracking-wider flex items-center gap-2 ${isDark ? "border-slate-700 text-slate-200" : "border-slate-100 text-slate-900"}`}>
                  <span className="w-5 h-5 rounded-full bg-[#0057FF]/10 text-[#0057FF] text-[10px] font-black flex items-center justify-center">4</span>
                  Payment Method
                </h3>

                {/* Method Tabs */}
                <div className={`flex gap-3 mt-1`}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("CARD")}
                    className={`flex-1 flex items-center gap-2.5 p-3.5 border rounded-xl transition-all ${
                      paymentMethod === "CARD"
                        ? isDark ? "border-[#0057FF] bg-[#0057FF]/8 text-white" : "border-blue-500 bg-blue-50 text-slate-900"
                        : isDark ? "border-slate-700 text-slate-400 hover:border-slate-600" : "border-slate-200 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      paymentMethod === "CARD" ? "border-[#0057FF]" : isDark ? "border-slate-600" : "border-slate-300"
                    }`}>
                      {paymentMethod === "CARD" && <div className="w-2 h-2 rounded-full bg-[#0057FF]" />}
                    </div>
                    <CreditCard className={`w-4 h-4 shrink-0 ${paymentMethod === "CARD" ? "text-[#0057FF]" : ""}`} />
                    <span className="text-xs font-bold text-left">Pay via Razorpay<br/><span className="text-[10px] font-medium opacity-80">Cards, UPI, Netbanking</span></span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`flex-1 flex items-center gap-2.5 p-3.5 border rounded-xl transition-all ${
                      paymentMethod === "COD"
                        ? isDark ? "border-[#D4AF37] bg-[#D4AF37]/8 text-white" : "border-amber-500 bg-amber-50 text-slate-900"
                        : isDark ? "border-slate-700 text-slate-400 hover:border-slate-600" : "border-slate-200 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      paymentMethod === "COD" ? "border-[#D4AF37]" : isDark ? "border-slate-600" : "border-slate-300"
                    }`}>
                      {paymentMethod === "COD" && <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />}
                    </div>
                    <Banknote className={`w-4 h-4 shrink-0 ${paymentMethod === "COD" ? "text-[#D4AF37]" : ""}`} />
                    <span className="text-xs font-bold text-left">Cash on Delivery<br/><span className="text-[10px] font-medium opacity-80">Pay at doorstep</span></span>
                  </button>
                </div>

                {/* Redirect Info */}
                {paymentMethod === "CARD" && (
                  <div className="space-y-4 mt-2">
                    <div className={`rounded-xl p-4 border flex items-start gap-3 ${isDark ? "bg-[#0057FF]/5 border-[#0057FF]/20" : "bg-blue-50 border-blue-200"}`}>
                      <Lock className="w-5 h-5 text-[#0057FF] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-[#0057FF] mb-1">Secure Checkout via Razorpay</p>
                        <p className={`text-[11px] leading-relaxed font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                          After clicking "Complete Secure Order", you will be safely redirected to Razorpay to complete your payment using Credit/Debit Card, UPI, Wallets, or Netbanking.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* COD Info */}
                {paymentMethod === "COD" && (
                  <div className={`mt-2 rounded-xl p-4 border flex items-start gap-3 ${ isDark ? "bg-[#D4AF37]/5 border-[#D4AF37]/20" : "bg-amber-50 border-amber-200" }`}>
                    <Banknote className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-[#D4AF37] mb-1">Cash on Delivery Selected</p>
                      <p className={`text-[11px] leading-relaxed font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        Pay in cash when your order is delivered. Our delivery partner will collect the payment at your doorstep. Please keep the exact amount ready.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || !selectedAddressId || !selectedService}
                className={`w-full font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  paymentMethod === "COD"
                    ? "bg-[#D4AF37] hover:bg-[#B59328] text-slate-900 hover:shadow-[0_20px_40px_-15px_rgba(212,175,55,0.4)]"
                    : "bg-[#0057FF] hover:bg-[#0046CC] text-white hover:shadow-[0_20px_40px_-15px_rgba(0,87,255,0.4)]"
                }`}
              >
                {loading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                ) : paymentMethod === "COD" ? (
                  <><Banknote className="w-5 h-5" /> Place Order — Pay on Delivery (${finalTotal.toFixed(2)})</>
                ) : (
                  <><CheckCircle2 className="w-5 h-5" /> Complete Secure Order (${finalTotal.toFixed(2)})</>
                )}
              </button>
            </form>

            {/* Order Summary */}
            <div className="lg:col-span-5 space-y-6">
              <div className={`rounded-3xl p-6 shadow-sm space-y-4 border sticky top-28 ${cardBg}`}>
                <h3 className={`font-extrabold text-sm border-b pb-3 uppercase tracking-wider flex items-center gap-2 ${isDark ? "border-slate-700 text-slate-200" : "border-slate-100 text-slate-900"}`}>
                  <ShoppingBag className="w-4.5 h-4.5 text-[#0057FF]" /> Order Summary
                </h3>
                <div className={`divide-y max-h-[280px] overflow-y-auto pr-1 ${isDark ? "divide-slate-700/50" : "divide-slate-50"}`}>
                  {cart.map((item) => (
                    <div key={`${item.product.id}-${item.selectedColor}`} className="py-3 flex gap-3 text-xs">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        width={48}
                        height={48}
                        decoding="async"
                        sizes="48px"
                        className={`w-12 h-12 object-contain border rounded-lg shrink-0 ${isDark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-100"}`}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className={`font-bold truncate leading-snug ${text}`}>{item.product.name}</h4>
                        <p className={`text-[10px] font-semibold mt-0.5 ${subtext}`}>Qty: {item.quantity} | {item.selectedColor}</p>
                      </div>
                      <span className={`font-extrabold shrink-0 ${text}`}>${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className={`border-t pt-4 space-y-2.5 text-xs font-semibold ${isDark ? "border-slate-700 text-slate-400" : "border-slate-100 text-slate-500"}`}>
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className={`font-bold ${text}`}>${cartTotal.toFixed(2)}</span>
                  </div>
                  
                  {billSummary?.discountApplied > 0 && (
                    <div className="flex justify-between text-[#D4AF37]">
                      <span>Discount</span>
                      <span>-${billSummary.discountApplied.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className={deliveryQuoteCost === 0 ? "text-[#D4AF37] font-bold" : `font-bold ${text}`}>
                      {deliveryQuoteCost === 0 ? "FREE" : `$${deliveryQuoteCost.toFixed(2)}`}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Tax (5%)</span>
                    <span className={`font-bold ${text}`}>${taxCost.toFixed(2)}</span>
                  </div>
                  
                  <div className={`border-t pt-3 mt-3 flex justify-between items-center text-sm ${isDark ? "border-slate-700" : "border-slate-100"}`}>
                    <span className={`font-black ${text}`}>Total</span>
                    <span className="font-black text-lg text-[#0057FF]">${finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className={`rounded-2xl p-4 border text-[10px] font-bold space-y-1.5 ${isDark ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-50 border-slate-100 text-slate-500"}`}>
                  <div className={`flex items-center gap-1.5 ${text}`}>
                    <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Safe Shopping Guarantee</span>
                  </div>
                  <p className="leading-relaxed">Satisfied or refund within 30 days. No questions asked.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
