"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { useQuery, useMutation } from "@apollo/client/react";
import {
  GET_MY_ADDRESSES, GET_MY_ORDERS, CREATE_USER_ADDRESS, DELETE_USER_ADDRESS, UPDATE_ME,
  UPDATE_USER_ADDRESS, CREATE_ORDER_REVIEW, CREATE_COMPANY_REVIEW,
  GET_ORDER_REVIEWS, GET_COMPANY_REVIEWS, REQUEST_ORDER_RETURN
} from "@/graphql/queries";
import {
  User as UserIcon, Package, LogOut, ChevronRight,
  Star, MapPin, Truck, Plus, Trash2, Pencil, Check, X, MessageSquare, RotateCcw
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import dynamic from "next/dynamic";

const Footer = dynamic(() => import("@/components/Footer").then(m => m.Footer), { ssr: true });

type Tab = "profile" | "addresses" | "orders" | "reviews";
type AuthTab = "password" | "otp";

export default function AccountClient() {
  const { user, userLoading, login, sendOtp, loginWithOtp, logout, theme, refetchUser } = useStore();
  const isDark = theme === "dark";
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  // Edit profile state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "", newPassword: "", confirmPassword: "" });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState(false);

  // Auth inputs
  const [authTab, setAuthTab] = useState<AuthTab>("password");
  const [emailOrMobile, setEmailOrMobile] = useState("");
  const [password, setPassword] = useState("");
  const [mobilenumber, setMobilenumber] = useState("");
  const [otp, setOtp] = useState("");
  
  // Auth state flags
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Address Modal form inputs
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
    isPrimary: false
  });

  // Queries & Mutations
  const { data: addrData, refetch: refetchAddresses } = useQuery(GET_MY_ADDRESSES, {
    skip: !user,
  });
  const { data: orderData, refetch: refetchOrders } = useQuery(GET_MY_ORDERS, {
    skip: !user,
  });
  const { data: orderReviewData, refetch: refetchOrderReviews } = useQuery(GET_ORDER_REVIEWS, {
    skip: !user,
  });
  const { data: companyReviewData, refetch: refetchCompanyReviews } = useQuery(GET_COMPANY_REVIEWS, {
    skip: !user,
  });

  const [createUserAddress] = useMutation(CREATE_USER_ADDRESS);
  const [deleteUserAddress] = useMutation(DELETE_USER_ADDRESS);
  const [updateUserAddress] = useMutation(UPDATE_USER_ADDRESS);
  const [updateMeMutation] = useMutation(UPDATE_ME);
  const [createOrderReview] = useMutation(CREATE_ORDER_REVIEW);
  const [createCompanyReview] = useMutation(CREATE_COMPANY_REVIEW);
  const [requestOrderReturn] = useMutation(REQUEST_ORDER_RETURN);

  // Address edit state
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [editAddrForm, setEditAddrForm] = useState<any>({});

  // Review form state
  const [reviewForm, setReviewForm] = useState({ orderId: "", rating: 5, review: "", type: "order" as "order" | "company" });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Return request state
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [returnLoading, setReturnLoading] = useState(false);

  const bg = isDark ? "bg-[#090d16]" : "bg-slate-50";
  const card = isDark ? "bg-[#121824] border-slate-700" : "bg-white border-slate-100";
  const text = isDark ? "text-white" : "text-slate-900";
  const subtext = isDark ? "text-slate-400" : "text-slate-600";

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      await login(emailOrMobile, password);
    } catch (err: any) {
      setAuthError(err.message || "Login failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await sendOtp(mobilenumber);
      if (res?.success) {
        setOtpSent(true);
        if (res.otp) {
          setDevOtp(res.otp); // display OTP for developer helper
        }
      } else {
        setAuthError(res?.message || "Failed to dispatch verification code.");
      }
    } catch (err: any) {
      setAuthError(err.message || "Failed to send OTP.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      await loginWithOtp(mobilenumber, otp);
    } catch (err: any) {
      setAuthError(err.message || "OTP verification failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createUserAddress({
        variables: {
          input: {
            ...addrForm,
            isPrimary: Boolean(addrForm.isPrimary)
          }
        }
      });
      setShowAddressForm(false);
      setAddrForm({
        customerName: "",
        phoneNumber: "",
        addressLine1: "",
        addressLine2: "",
        landmark: "",
        pincode: "",
        state: "",
        district: "",
        isPrimary: false
      });
      refetchAddresses();
    } catch (err: any) {
      alert(err.message || "Failed to create address.");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (confirm("Are you sure you want to delete this address?")) {
      try {
        await deleteUserAddress({ variables: { id } });
        refetchAddresses();
      } catch (err: any) {
        alert(err.message || "Failed to delete address.");
      }
    }
  };

  const handleEditAddress = (addr: any) => {
    setEditingAddressId(addr.id);
    setEditAddrForm({
      customerName: addr.customerName || "",
      phoneNumber: addr.phoneNumber || "",
      addressLine1: addr.addressLine1 || "",
      addressLine2: addr.addressLine2 || "",
      landmark: addr.landmark || "",
      pincode: addr.pincode || "",
      state: addr.state || "",
      district: addr.district || "",
      isPrimary: addr.isPrimary || false,
    });
  };

  const handleUpdateAddress = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    try {
      await updateUserAddress({ variables: { id, input: editAddrForm } });
      setEditingAddressId(null);
      refetchAddresses();
    } catch (err: any) {
      alert(err.message || "Failed to update address.");
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.orderId || !reviewForm.review.trim()) {
      setReviewError("Please fill all fields.");
      return;
    }
    setReviewLoading(true);
    setReviewError(null);
    try {
      if (reviewForm.type === "order") {
        await createOrderReview({
          variables: { input: { orderId: reviewForm.orderId, ratingPoints: reviewForm.rating, review: reviewForm.review } }
        });
        refetchOrderReviews();
      } else {
        await createCompanyReview({
          variables: { input: { tenantId: reviewForm.orderId, ratingPoints: reviewForm.rating, review: reviewForm.review } }
        });
        refetchCompanyReviews();
      }
      setReviewSuccess(true);
      setReviewForm({ orderId: "", rating: 5, review: "", type: "order" });
    } catch (err: any) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setReviewLoading(false);
    }
  };

  const handleRequestReturn = async (orderId: string) => {
    if (!returnReason.trim()) {
      alert("Please provide a reason for the return.");
      return;
    }
    setReturnLoading(true);
    try {
      await requestOrderReturn({
        variables: { input: { orderId, reason: returnReason, items: [] } }
      });
      setReturnOrderId(null);
      setReturnReason("");
      refetchOrders();
      alert("Return request submitted successfully.");
    } catch (err: any) {
      alert(err.message || "Failed to submit return request.");
    } finally {
      setReturnLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center ${bg}`}>
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className={`mt-4 text-xs font-semibold ${subtext}`}>Hydrating account profile...</p>
      </div>
    );
  }

  // User is not authenticated -> Render Auth Form
  if (!user) {
    return (
      <div className={`min-h-screen flex flex-col ${bg} transition-colors duration-300`}>
        <Header />
        <main className="flex-1 flex items-center justify-center py-16 px-4">
          <div className={`w-full max-w-md rounded-3xl border shadow-xl overflow-hidden p-8 ${card}`}>
            <h2 className={`text-2xl font-black text-center tracking-tight mb-2 ${text}`}>Access Storefront Profile</h2>
            <p className={`text-xs text-center mb-8 ${subtext}`}>Join our loyalty program and track your cart orders</p>

            {/* Auth Tab Buttons */}
            <div className={`flex rounded-xl p-1 mb-6 border ${isDark ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200"}`}>
              <button
                onClick={() => { setAuthTab("password"); setAuthError(null); }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${authTab === "password" ? "bg-[#0057FF] text-white" : subtext}`}
              >
                Password Login
              </button>
              <button
                onClick={() => { setAuthTab("otp"); setAuthError(null); }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${authTab === "otp" ? "bg-[#0057FF] text-white" : subtext}`}
              >
                SMS OTP Login/Signup
              </button>
            </div>

            {authError && (
              <div className="mb-4 p-3.5 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 text-xs font-semibold">
                {authError}
              </div>
            )}

            {authTab === "password" ? (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Email or Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={emailOrMobile}
                    onChange={(e) => setEmailOrMobile(e.target.value)}
                    placeholder="Enter email or mobile"
                    autoComplete="username"
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                  />
                </div>
                <div>
                  <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-3 px-4 rounded-xl text-sm transition-all disabled:opacity-50 mt-4"
                >
                  {authLoading ? "Authenticating..." : "Sign In with Password"}
                </button>
              </form>
            ) : (
              <div>
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Mobile Phone Number</label>
                      <input
                        type="text"
                        required
                        value={mobilenumber}
                        onChange={(e) => setMobilenumber(e.target.value)}
                        placeholder="+15550199"
                        autoComplete="tel"
                        className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-3 px-4 rounded-xl text-sm transition-all disabled:opacity-50 mt-4"
                    >
                      {authLoading ? "Sending OTP..." : "Send Verification Code"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Verification OTP Code</label>
                      <input
                        type="text"
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="123456"
                        autoComplete="one-time-code"
                        className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                      />
                    </div>
                    {devOtp && (
                      <div className="p-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs font-bold">
                        Dev Mode Helper - Generated OTP Code: {devOtp}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setOtpSent(false)}
                        className={`flex-1 border font-bold py-3 px-4 rounded-xl text-sm ${isDark ? "border-slate-700 text-slate-300" : "border-slate-200 text-slate-600"}`}
                      >
                        Edit Mobile
                      </button>
                      <button
                        type="submit"
                        disabled={authLoading}
                        className="flex-1 bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-3 px-4 rounded-xl text-sm transition-all disabled:opacity-50"
                      >
                        {authLoading ? "Verifying..." : "Verify & Login"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // User is authenticated -> Render Dashboard
  const tabs = [
    { id: "profile" as Tab, label: "My Profile", icon: UserIcon },
    { id: "addresses" as Tab, label: "Addresses", icon: MapPin },
    { id: "orders" as Tab, label: "Orders", icon: Package },
    { id: "reviews" as Tab, label: "Reviews", icon: MessageSquare },
  ];

  return (
    <div className={`min-h-screen flex flex-col ${bg} transition-colors duration-300`}>
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar */}
          <aside className="md:w-64 shrink-0">
            <div className={`rounded-2xl border p-6 mb-4 text-center ${card}`}>
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#0057FF] to-[#003DB3] flex items-center justify-center text-white mx-auto mb-3 shadow-lg">
                <UserIcon className="w-9 h-9" />
              </div>
              <h2 className={`font-extrabold text-lg ${text}`}>{user.name}</h2>
              <p className={`text-xs mt-1 ${subtext}`}>{user.email || user.mobilenumber}</p>
              <div className="flex items-center justify-center gap-1 mt-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current text-[#D4AF37]" />
                ))}
                <span className={`text-xs ml-1 ${subtext}`}>{user.role}</span>
              </div>
            </div>

            {/* Nav Links */}
            <nav className={`rounded-2xl border overflow-hidden ${card}`}>
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm font-semibold transition-colors border-b last:border-b-0 ${
                    isDark ? "border-slate-700" : "border-slate-50"
                  } ${
                    activeTab === id
                      ? "bg-[#0057FF]/10 text-[#0057FF]"
                      : isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  {label}
                  <ChevronRight className={`w-4 h-4 ml-auto transition-opacity ${activeTab === id ? "opacity-100" : "opacity-0"}`} />
                </button>
              ))}
              <button
                onClick={logout}
                className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm font-semibold transition-colors text-red-400 ${isDark ? "hover:bg-slate-800" : "hover:bg-slate-50"}`}
              >
                <LogOut className="w-4.5 h-4.5" />
                Sign Out
              </button>
            </nav>
          </aside>

          {/* Main Dashboard Content */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              {activeTab === "profile" && (
                <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="space-y-6">
                  <div className={`rounded-2xl border p-6 ${card}`}>
                    <div className="flex items-center justify-between mb-5">
                      <h3 className={`font-extrabold text-lg ${text}`}>Personal Information</h3>
                      {!isEditing ? (
                        <button
                          onClick={() => {
                            setEditForm({ name: user.name || "", email: user.email || "", newPassword: "", confirmPassword: "" });
                            setEditError(null);
                            setEditSuccess(false);
                            setIsEditing(true);
                          }}
                          className="flex items-center gap-1.5 text-xs font-bold text-[#0057FF] hover:text-[#0046CC] transition-colors px-3 py-1.5 rounded-lg border border-[#0057FF]/20 hover:bg-blue-50/50 relative after:absolute after:inset-y-[-10px] after:inset-x-0 after:content-['']"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit Profile
                        </button>
                      ) : (
                        <button
                          onClick={() => { setIsEditing(false); setEditError(null); }}
                          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors px-3 py-1.5 rounded-lg border border-slate-200"
                        >
                          <X className="w-3.5 h-3.5" /> Cancel
                        </button>
                      )}
                    </div>

                    {!isEditing ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                          { label: "Account ID", value: user.id },
                          { label: "Full Name", value: user.name },
                          { label: "Email Address", value: user.email || "Not Configured" },
                          { label: "Mobile Number", value: user.mobilenumber },
                          { label: "Role Type", value: user.role },
                          { label: "Account Status", value: user.status },
                        ].map(({ label, value }) => (
                          <div key={label}>
                            <label className={`text-xs font-bold uppercase tracking-wider mb-1 block ${subtext}`}>{label}</label>
                            <div className={`text-sm font-semibold py-2.5 px-3 rounded-xl border ${isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-200 bg-slate-50 text-slate-800"}`}>{value}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (editForm.newPassword && editForm.newPassword !== editForm.confirmPassword) {
                            setEditError("Passwords do not match.");
                            return;
                          }
                          setEditSaving(true);
                          setEditError(null);
                          try {
                            const input: any = {
                              name: editForm.name,
                              email: editForm.email,
                            };
                            if (editForm.newPassword) {
                              input.password = editForm.newPassword;
                            }
                            await updateMeMutation({
                              variables: {
                                input,
                              },
                            });
                            await refetchUser();
                            setEditSuccess(true);
                            setIsEditing(false);
                          } catch (err: any) {
                            setEditError(err.message || "Failed to update profile.");
                          } finally {
                            setEditSaving(false);
                          }
                        }}
                        className="space-y-4"
                      >
                        {editError && (
                          <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 text-xs font-semibold">
                            {editError}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Full Name</label>
                            <input
                              type="text"
                              value={editForm.name}
                              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              placeholder="Your full name"
                              autoComplete="name"
                              className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                            />
                          </div>
                          <div>
                            <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Email Address</label>
                            <input
                              type="email"
                              value={editForm.email}
                              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                              placeholder="email@example.com"
                              autoComplete="email"
                              className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                            />
                          </div>
                        </div>
                        <div className={`border-t pt-4 ${isDark ? "border-slate-700" : "border-slate-100"}`}>
                          <p className={`text-xs font-bold uppercase tracking-wider mb-3 ${subtext}`}>Change Password <span className="font-normal normal-case">(leave blank to keep current)</span></p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>New Password</label>
                              <input
                                type="password"
                                value={editForm.newPassword}
                                onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                                placeholder="••••••••"
                                autoComplete="new-password"
                                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                              />
                            </div>
                            <div>
                              <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Confirm Password</label>
                              <input
                                type="password"
                                value={editForm.confirmPassword}
                                onChange={(e) => setEditForm({ ...editForm, confirmPassword: e.target.value })}
                                placeholder="••••••••"
                                autoComplete="new-password"
                                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF] ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => { setIsEditing(false); setEditError(null); }}
                            className={`px-5 py-2.5 border rounded-xl text-xs font-bold transition-colors ${isDark ? "border-slate-700 text-slate-300 hover:bg-slate-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={editSaving}
                            className="px-5 py-2.5 bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold rounded-xl text-xs transition-all disabled:opacity-50 flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {editSaving ? "Saving..." : "Save Changes"}
                          </button>
                        </div>
                      </form>
                    )}

                    {editSuccess && !isEditing && (
                      <div className="mt-4 p-3 rounded-xl border border-green-500/20 bg-green-500/5 text-green-400 text-xs font-semibold">
                        ✓ Profile updated successfully.
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === "addresses" && (
                <motion.div key="addresses" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="space-y-6">
                  <div className={`rounded-2xl border p-6 ${card}`}>
                    <div className="flex items-center justify-between mb-5">
                      <h3 className={`font-extrabold text-lg ${text}`}>Saved Addresses</h3>
                      <button
                        onClick={() => setShowAddressForm(true)}
                        className="text-xs font-bold text-[#0057FF] hover:text-[#0046CC] flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add New
                      </button>
                    </div>

                    {showAddressForm && (
                      <form onSubmit={handleCreateAddress} className={`border p-4 rounded-xl mb-6 space-y-4 ${isDark ? "border-slate-700" : "border-slate-200"}`}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-bold block mb-1">Customer Name</label>
                            <input
                              type="text"
                              required
                              value={addrForm.customerName}
                              onChange={(e) => setAddrForm({...addrForm, customerName: e.target.value})}
                              placeholder="John Doe"
                              autoComplete="name"
                              className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold block mb-1">Phone Number</label>
                            <input
                              type="text"
                              required
                              value={addrForm.phoneNumber}
                              onChange={(e) => setAddrForm({...addrForm, phoneNumber: e.target.value})}
                              placeholder="9988776655"
                              autoComplete="tel"
                              className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold block mb-1">Address Line 1</label>
                          <input
                            type="text"
                            required
                            value={addrForm.addressLine1}
                            onChange={(e) => setAddrForm({...addrForm, addressLine1: e.target.value})}
                            placeholder="Flat/House/Apartment details"
                            autoComplete="address-line1"
                            className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="text-[10px] font-bold block mb-1">Landmark</label>
                            <input
                              type="text"
                              value={addrForm.landmark}
                              onChange={(e) => setAddrForm({...addrForm, landmark: e.target.value})}
                              placeholder="Near Main Library"
                              autoComplete="address-line2"
                              className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold block mb-1">Pincode</label>
                            <input
                              type="text"
                              required
                              value={addrForm.pincode}
                              onChange={(e) => setAddrForm({...addrForm, pincode: e.target.value})}
                              placeholder="123456"
                              autoComplete="postal-code"
                              className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold block mb-1">District</label>
                            <input
                              type="text"
                              required
                              value={addrForm.district}
                              onChange={(e) => setAddrForm({...addrForm, district: e.target.value})}
                              placeholder="District Name"
                              autoComplete="address-level2"
                              className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-bold block mb-1">State</label>
                            <input
                              type="text"
                              required
                              value={addrForm.state}
                              onChange={(e) => setAddrForm({...addrForm, state: e.target.value})}
                              placeholder="State Name"
                              autoComplete="address-level1"
                              className={`w-full px-3 py-2 border rounded-lg text-xs focus:outline-none ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"}`}
                            />
                          </div>
                          <div className="flex items-center gap-2 pt-5">
                            <input
                              type="checkbox"
                              id="isPrimary"
                              checked={addrForm.isPrimary}
                              onChange={(e) => setAddrForm({...addrForm, isPrimary: e.target.checked})}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label htmlFor="isPrimary" className="text-xs font-bold cursor-pointer">Set as primary address</label>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowAddressForm(false)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold ${isDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="bg-[#0057FF] text-white px-4 py-2 rounded-lg text-xs font-bold"
                          >
                            Save Address
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(addrData as any)?.myAddresses && (addrData as any).myAddresses.length > 0 ? (
                        (addrData as any).myAddresses.map((addr: any) => (
                          <div
                            key={addr.id}
                            className={`border rounded-xl p-4 flex flex-col justify-between ${
                              addr.isPrimary
                                ? isDark ? "border-[#0057FF]/40 bg-[#0057FF]/5" : "border-blue-100 bg-blue-50"
                                : isDark ? "border-slate-800 bg-slate-900/50" : "border-slate-100 bg-white"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <MapPin className="w-5 h-5 text-[#0057FF] shrink-0 mt-0.5" />
                              <div>
                                <p className={`text-sm font-bold mb-1 ${text}`}>{addr.customerName}</p>
                                <p className={`text-xs ${subtext}`}>{addr.phoneNumber}</p>
                                <p className={`text-xs mt-1.5 leading-relaxed ${subtext}`}>
                                  {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ""}, {addr.landmark ? `${addr.landmark}, ` : ""}{addr.district}, {addr.state} - {addr.pincode}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between border-t mt-4 pt-3 border-slate-700/10">
                              {addr.isPrimary ? (
                                <span className="text-[10px] font-bold text-[#D4AF37] bg-amber-500/10 px-2 py-0.5 rounded-full">Primary</span>
                              ) : (
                                <span className="text-[10px] text-slate-500">Secondary</span>
                              )}
                              <button
                                onClick={() => handleEditAddress(addr)}
                                className="text-blue-400 hover:text-blue-600 p-1 relative after:absolute after:inset-[-12px] after:content-['']"
                                aria-label="Edit address"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteAddress(addr.id)}
                                className="text-red-400 hover:text-red-600 p-1 relative after:absolute after:inset-[-12px] after:content-['']"
                                aria-label="Delete address"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className={`col-span-2 text-center py-8 text-xs ${subtext}`}>
                          No saved addresses found. Click &ldquo;Add New&rdquo; to add your delivery location.
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "orders" && (
                <motion.div key="orders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className={`rounded-2xl border overflow-hidden ${card}`}>
                  <div className={`p-6 border-b ${isDark ? "border-slate-700" : "border-slate-100"}`}>
                    <h3 className={`font-extrabold text-lg ${text}`}>Order History</h3>
                    <p className={`text-xs mt-1 ${subtext}`}>{(orderData as any)?.myOrders?.length || 0} orders total</p>
                  </div>
                  <div className="divide-y divide-slate-700/20">
                    {(orderData as any)?.myOrders && (orderData as any).myOrders.length > 0 ? (
                      (orderData as any).myOrders.map((order: any) => (
                        <div key={order.id} className={`p-6 transition-colors ${isDark ? "hover:bg-slate-800/30" : "hover:bg-slate-50"}`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                              <div className={`p-3 rounded-xl ${isDark ? "bg-slate-700" : "bg-slate-100"}`}>
                                <Truck className="w-5 h-5 text-[#0057FF]" />
                              </div>
                              <div>
                                <p className={`text-sm font-extrabold ${text}`}>Ref: #{order.id.slice(0, 8).toUpperCase()}</p>
                                <p className={`text-xs mt-0.5 ${subtext}`}>
                                  {new Date(order.createdAt).toLocaleDateString()} &bull; {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 sm:ml-auto">
                              <span className={`text-xs font-bold px-3 py-1 rounded-full text-blue-400 ${isDark ? "bg-slate-800" : "bg-slate-100"}`}>{order.orderStatus}</span>
                              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                order.paymentStatus === "PAID" ? "text-green-400 bg-green-500/10" : "text-amber-400 bg-amber-500/10"
                              }`}>{order.paymentStatus}</span>
                              <span className={`text-sm font-extrabold ${text}`}>&#8377;{order.grandTotal.toFixed(2)}</span>
                              {(order.orderStatus === "DELIVERED" || order.orderStatus === "COMPLETED") && !order.returns?.length && (
                                <button
                                  onClick={() => { setReturnOrderId(order.id); setReturnReason(""); }}
                                  className="text-xs font-bold text-orange-400 hover:text-orange-600 flex items-center gap-1"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" /> Return
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Return request inline form */}
                          {returnOrderId === order.id && (
                            <div className={`mt-4 p-4 rounded-xl border ${isDark ? "border-orange-500/20 bg-orange-500/5" : "border-orange-200 bg-orange-50"}`}>
                              <p className="text-xs font-bold text-orange-400 mb-2">Return Request for #{order.id.slice(0,8).toUpperCase()}</p>
                              <textarea
                                value={returnReason}
                                onChange={e => setReturnReason(e.target.value)}
                                placeholder="Reason for return..."
                                rows={2}
                                className={`w-full px-3 py-2 border rounded-lg text-xs mb-2 ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-200"}`}
                              />
                              <div className="flex gap-2">
                                <button onClick={() => handleRequestReturn(order.id)} disabled={returnLoading} className="px-4 py-1.5 bg-orange-500 text-white font-bold rounded-lg text-xs disabled:opacity-50">
                                  {returnLoading ? "Submitting..." : "Submit Return"}
                                </button>
                                <button onClick={() => setReturnOrderId(null)} className={`px-4 py-1.5 border rounded-lg text-xs font-bold ${isDark ? "border-slate-700 text-slate-400" : "border-slate-200 text-slate-500"}`}>Cancel</button>
                              </div>
                            </div>
                          )}

                          {/* Return status badge */}
                          {order.returns?.length > 0 && (
                            <div className={`mt-3 flex items-center gap-2 text-[10px] font-bold px-3 py-1.5 rounded-full w-fit ${
                              isDark ? "bg-orange-500/10 text-orange-400" : "bg-orange-50 text-orange-600"
                            }`}>
                              <RotateCcw className="w-3 h-3" />
                              Return: {order.returns[0].status} {order.returns[0].refundStatus ? `| Refund: ${order.returns[0].refundStatus}` : ""}
                            </div>
                          )}

                          {/* Nested Items details */}
                          <div className="mt-4 pt-4 border-t border-slate-700/10 space-y-3">
                            {order.items.map((item: any) => (
                              <div key={item.id} className="flex items-center gap-3 text-xs">
                                <Image
                                  src={item.product?.media?.[0]?.mediaUrl || "/images/placeholder.webp"}
                                  alt={item.product?.title}
                                  width={32}
                                  height={32}
                                  decoding="async"
                                  sizes="32px"
                                  className={`w-8 h-8 object-contain border rounded-md ${isDark ? "bg-slate-800 border-slate-700" : "bg-slate-50"}`}
                                />
                                <div className="flex-1 min-w-0">
                                  <p className={`font-semibold truncate ${text}`}>{item.product?.title}</p>
                                  <p className={`text-[10px] ${subtext}`}>Qty: {item.quantity} &bull; Unit: ${item.unitPrice}</p>
                                </div>
                                <span className={`font-bold ${text}`}>₹{item.subtotal.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className={`text-center py-20 px-6 ${subtext}`}>
                        <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                        <h3 className={`font-extrabold text-sm mb-1 ${text}`}>No orders found</h3>
                        <p className="text-xs">Your purchase transaction history will appear here once you buy items.</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === "reviews" && (
                <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="space-y-6">
                  {/* Submit Review Form */}
                  <div className={`rounded-2xl border p-6 ${card}`}>
                    <h3 className={`font-extrabold text-lg mb-4 ${text}`}>Write a Review</h3>
                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setReviewForm({...reviewForm, type: "order"})} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${ reviewForm.type === "order" ? "bg-[#0057FF] text-white" : isDark ? "bg-slate-800 text-slate-400" : "bg-slate-100 text-slate-500" }`}>Order Review</button>
                        <button type="button" onClick={() => setReviewForm({...reviewForm, type: "company"})} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${ reviewForm.type === "company" ? "bg-[#0057FF] text-white" : isDark ? "bg-slate-800 text-slate-400" : "bg-slate-100 text-slate-500" }`}>Store Review</button>
                      </div>
                      <div>
                        <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>{reviewForm.type === "order" ? "Order ID" : "Store/Tenant ID"}</label>
                        <input
                          type="text"
                          value={reviewForm.orderId}
                          onChange={e => setReviewForm({...reviewForm, orderId: e.target.value})}
                          placeholder={reviewForm.type === "order" ? "Paste Order ID" : "Paste Store/Tenant ID"}
                          className={`w-full px-4 py-2.5 border rounded-xl text-xs ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                        />
                        {reviewForm.type === "order" && (orderData as any)?.myOrders?.length > 0 && (
                          <div className={`mt-1 text-[10px] ${subtext}`}>
                            Quick select: {(orderData as any).myOrders.slice(0,3).map((o: any) => (
                              <button key={o.id} type="button" onClick={() => setReviewForm({...reviewForm, orderId: o.id})} className="ml-1 text-[#0057FF] hover:underline">
                                #{o.id.slice(0,8)}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Rating</label>
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map(n => (
                            <button key={n} type="button" onClick={() => setReviewForm({...reviewForm, rating: n})} className={`p-1 transition-transform hover:scale-110 ${ n <= reviewForm.rating ? "text-[#D4AF37]" : "text-slate-400" }`}>
                              <Star className="w-5 h-5 fill-current" />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className={`text-xs font-bold block mb-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>Review</label>
                        <textarea
                          value={reviewForm.review}
                          onChange={e => setReviewForm({...reviewForm, review: e.target.value})}
                          placeholder="Share your experience..."
                          rows={3}
                          className={`w-full px-4 py-2.5 border rounded-xl text-xs ${isDark ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                        />
                      </div>
                      {reviewError && <p className="text-xs text-red-400">{reviewError}</p>}
                      {reviewSuccess && <p className="text-xs text-green-400">✓ Review submitted!</p>}
                      <button type="submit" disabled={reviewLoading} className="w-full bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold py-2.5 px-4 rounded-xl text-sm disabled:opacity-50">
                        {reviewLoading ? "Submitting..." : "Submit Review"}
                      </button>
                    </form>
                  </div>

                  {/* My Order Reviews */}
                  <div className={`rounded-2xl border p-6 ${card}`}>
                    <h3 className={`font-extrabold text-base mb-4 ${text}`}>My Order Reviews</h3>
                    {(orderReviewData as any)?.orderReviews?.length > 0 ? (
                      <div className="space-y-3">
                        {(orderReviewData as any).orderReviews.map((r: any) => (
                          <div key={r.id} className={`p-4 border rounded-xl ${isDark ? "border-slate-700" : "border-slate-100"}`}>
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex gap-0.5">{[1,2,3,4,5].map(n => <Star key={n} className={`w-3.5 h-3.5 fill-current ${n <= r.ratingPoints ? "text-[#D4AF37]" : "text-slate-600"}`} />)}</div>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ r.status === "APPROVED" ? "text-green-400 bg-green-500/10" : "text-amber-400 bg-amber-500/10" }`}>{r.status}</span>
                            </div>
                            <p className={`text-xs mt-1 ${subtext}`}>{r.review}</p>
                            <p className={`text-[10px] mt-1 ${subtext}`}>{new Date(r.createdAt).toLocaleDateString()}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className={`text-xs ${subtext}`}>No order reviews yet.</p>
                    )}
                  </div>

                  {/* My Company/Store Reviews */}
                  <div className={`rounded-2xl border p-6 ${card}`}>
                    <h3 className={`font-extrabold text-base mb-4 ${text}`}>My Store Reviews</h3>
                    {(companyReviewData as any)?.companyReviews?.length > 0 ? (
                      <div className="space-y-3">
                        {(companyReviewData as any).companyReviews.map((r: any) => (
                          <div key={r.id} className={`p-4 border rounded-xl ${isDark ? "border-slate-700" : "border-slate-100"}`}>
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex gap-0.5">{[1,2,3,4,5].map(n => <Star key={n} className={`w-3.5 h-3.5 fill-current ${n <= r.ratingPoints ? "text-[#D4AF37]" : "text-slate-600"}`} />)}</div>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ r.status === "APPROVED" ? "text-green-400 bg-green-500/10" : "text-amber-400 bg-amber-500/10" }`}>{r.status}</span>
                            </div>
                            <p className={`text-xs mt-1 ${subtext}`}>{r.review}</p>
                            <p className={`text-[10px] mt-1 ${subtext}`}>{new Date(r.createdAt).toLocaleDateString()}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className={`text-xs ${subtext}`}>No store reviews yet.</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
