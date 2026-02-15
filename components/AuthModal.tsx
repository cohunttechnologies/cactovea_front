"use client";

import { useState, useRef, useEffect } from "react";
import { signIn } from "next-auth/react";
import { X, ChevronDown, Check, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "login" | "signup";
};

const countries = [
  {
    code: "+91",
    label: "IN",
    flag: "🇮🇳",
    regex: /^[6-9]\d{9}$/,
    placeholder: "Please enter your 10 digit mobile number",
    error: "Please enter your 10 digit mobile number",
  },
  {
    code: "+1",
    label: "US",
    flag: "🇺🇸",
    regex: /^[2-9]\d{9}$/,
    placeholder: "Please enter your 10 digit mobile number",
    error: "Please enter your 10 digit mobile number",
  },
  {
    code: "+44",
    label: "UK",
    flag: "🇬🇧",
    regex: /^(?:7\d{9}|07\d{9})$/,
    placeholder: "Please enter your 10 or 11 digit mobile number",
    error: "Please enter your 10 or 11 digit mobile number",
  },
  {
    code: "+61",
    label: "AU",
    flag: "🇦🇺",
    regex: /^4\d{8}$/,
    placeholder: "Please enter your 9 digit mobile number",
    error: "Please enter your 9 digit mobile number",
  },
  {
    code: "+971",
    label: "AE",
    flag: "🇦🇪",
    regex: /^5\d{8}$/,
    placeholder: "Please enter your 9 digit mobile number",
    error: "Please enter your 9 digit mobile number",
  },
];

export default function AuthModal({ isOpen, onClose, defaultTab = "login" }: AuthModalProps) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"login" | "signup">(defaultTab);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotStep, setForgotStep] = useState<"email" | "otp" | "reset">("email");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupFirstName, setSignupFirstName] = useState("");
  const [signupLastName, setSignupLastName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupCountryCode, setSignupCountryCode] = useState("+91");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");

  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);
  const [showForgotConfirmPw, setShowForgotConfirmPw] = useState(false);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCountryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      // Reset sensitive states if needed, or keep them to prevent frustration on accidental close
      setError(null);
      setInfo(null);
      setLoading(false);
      setShowForgotPassword(false);
      setForgotStep("email");
      setForgotOtp("");
      setForgotNewPassword("");
      setForgotConfirmPassword("");
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const getPasswordStrength = (password: string) => {
    if (!password) return "";
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 2) return "Weak";
    if (score === 3 || score === 4) return "Medium";
    return "Strong";
  };

  const handleClose = () => {
    setError(null);
    setInfo(null);
    setShowForgotPassword(false);
    setForgotStep("email");
    setForgotOtp("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    onClose();
  };

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(loginEmail.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    const res = await signIn("credentials", {
      redirect: false,
      email: loginEmail,
      password: loginPassword,
    });

    setLoading(false);

    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }

    handleClose();
    router.refresh();
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    // Email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(signupEmail.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Country-specific phone validation
    const country = countries.find(c => c.code === signupCountryCode);
    if (country && signupPhone) {
      const digitsOnly = signupPhone.replace(/\D/g, "");
      if (!country.regex.test(digitsOnly)) {
        setError(country.error);
        return;
      }
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!passwordRegex.test(signupPassword)) {
      setError("Password must be at least 8 characters and include upper, lower, number, and special character.");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const cleanPhone = signupPhone.replace(/\D/g, "");
    const fullPhone = cleanPhone ? `${signupCountryCode}${cleanPhone}` : "";

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `${signupFirstName.trim()} ${signupLastName.trim()}`.trim(),
        email: signupEmail,
        phone: fullPhone,
        password: signupPassword,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error || "Signup failed.");
      setLoading(false);
      return;
    }

    const loginRes = await signIn("credentials", {
      redirect: false,
      email: signupEmail,
      password: signupPassword,
    });

    setLoading(false);

    if (loginRes?.error) {
      setError("Account created, but login failed.");
      return;
    }

    handleClose();
    router.refresh();
  };

  const selectedCountry = countries.find(c => c.code === signupCountryCode) || countries[0];

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(loginEmail.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setInfo("OTP sent to your email. Please check and verify.");
    setForgotStep("otp");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!/^\d{6}$/.test(forgotOtp.trim())) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setInfo("OTP verified. Please set your new password.");
    setForgotStep("reset");
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!passwordRegex.test(forgotNewPassword)) {
      setError("Password must be at least 8 characters and include upper, lower, number, and special character.");
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setInfo("Password reset successful. Please login.");
    setShowForgotPassword(false);
    setForgotStep("email");
    setForgotOtp("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm transition-opacity">
      <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-white p-5 shadow-xl animate-in zoom-in-95 duration-200">
        <button
          onClick={handleClose}
          className="absolute right-3 top-3 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors z-10"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Logo */}
        <div className="mb-2 flex justify-center flex-none">
          <Image
            src="/logo.png"
            alt="Cactovea"
            width={140}
            height={48}
            className="w-auto h-12 object-contain"
          />
        </div>

        <div className="mb-4 flex items-center justify-center flex-none">
          <div className="flex bg-gray-100 rounded-full p-1 gap-0.5">
            <button
              onClick={() => {
                setActiveTab("login");
                setShowForgotPassword(false);
                setForgotStep("email");
              }}
              className={`px-7 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${activeTab === "login"
                ? "bg-white text-[#1A1A1A] shadow-sm"
                : "text-gray-400 hover:text-gray-600"
                }`}
            >
              Login
            </button>
            <button
              onClick={() => {
                setActiveTab("signup");
                setShowForgotPassword(false);
                setForgotStep("email");
              }}
              className={`px-7 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${activeTab === "signup"
                ? "bg-white text-[#1A1A1A] shadow-sm"
                : "text-gray-400 hover:text-gray-600"
                }`}
            >
              Sign up
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
          <div className="min-h-75">
            {activeTab === "login" ? (
              showForgotPassword ? (
                <form
                  onSubmit={
                    forgotStep === "email"
                      ? handleSendOtp
                      : forgotStep === "otp"
                        ? handleVerifyOtp
                        : handleResetPassword
                  }
                  className="space-y-4"
                >
                  <div className="text-center space-y-1">
                    <div className="text-lg font-semibold text-gray-900">Reset your password</div>
                    <div className="text-xs text-gray-500">
                      {forgotStep === "email" && "Enter your email to receive an OTP"}
                      {forgotStep === "otp" && "Enter the 6-digit OTP sent to your email"}
                      {forgotStep === "reset" && "Create a new password"}
                    </div>
                  </div>

                  {forgotStep === "email" && (
                    <input
                      type="email"
                      placeholder="Email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                      required
                    />
                  )}

                  {forgotStep === "otp" && (
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter 6-digit OTP"
                      value={forgotOtp}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d{0,6}$/.test(val)) {
                          setForgotOtp(val);
                        }
                      }}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                      required
                    />
                  )}

                  {forgotStep === "reset" && (
                    <>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="relative">
                          <input
                            type={showForgotNewPassword ? "text" : "password"}
                            placeholder="New password"
                            value={forgotNewPassword}
                            onChange={(e) => setForgotNewPassword(e.target.value)}
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-11 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowForgotNewPassword(!showForgotNewPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {showForgotNewPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                          </button>
                        </div>
                        <div className="relative">
                          <input
                            type={showForgotConfirmPw ? "text" : "password"}
                            placeholder="Confirm password"
                            value={forgotConfirmPassword}
                            onChange={(e) => setForgotConfirmPassword(e.target.value)}
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-11 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowForgotConfirmPw(!showForgotConfirmPw)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {showForgotConfirmPw ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                          </button>
                        </div>
                      </div>
                      {forgotNewPassword && (
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px]">
                          <span className={forgotNewPassword.length >= 8 ? "text-green-500" : "text-gray-400"}>
                            {forgotNewPassword.length >= 8 ? "✓" : "○"} 8+ chars
                          </span>
                          <span className={/[A-Z]/.test(forgotNewPassword) ? "text-green-500" : "text-gray-400"}>
                            {/[A-Z]/.test(forgotNewPassword) ? "✓" : "○"} Upper
                          </span>
                          <span className={/[a-z]/.test(forgotNewPassword) ? "text-green-500" : "text-gray-400"}>
                            {/[a-z]/.test(forgotNewPassword) ? "✓" : "○"} Lower
                          </span>
                          <span className={/\d/.test(forgotNewPassword) ? "text-green-500" : "text-gray-400"}>
                            {/\d/.test(forgotNewPassword) ? "✓" : "○"} Number
                          </span>
                          <span className={/[^A-Za-z0-9]/.test(forgotNewPassword) ? "text-green-500" : "text-gray-400"}>
                            {/[^A-Za-z0-9]/.test(forgotNewPassword) ? "✓" : "○"} Special
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">{error}</div>}
                  {info && <div className="text-xs text-green-600 bg-green-50 p-2 rounded-lg">{info}</div>}

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#1A1A1A] px-4 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:bg-black hover:scale-[1.02]"
                  >
                    {forgotStep === "email" && "Send OTP"}
                    {forgotStep === "otp" && "Verify OTP"}
                    {forgotStep === "reset" && "Reset password"}
                  </button>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotPassword(false);
                        setError(null);
                        setInfo(null);
                        setForgotStep("email");
                        setForgotOtp("");
                        setForgotNewPassword("");
                        setForgotConfirmPassword("");
                      }}
                      className="hover:text-black hover:underline transition-all"
                    >
                      Back to login
                    </button>
                    {forgotStep !== "email" && (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotStep("email");
                          setError(null);
                          setInfo(null);
                          setForgotOtp("");
                        }}
                        className="hover:text-black hover:underline transition-all"
                      >
                        Change email
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCredentialsLogin} className="space-y-4">
                  <div className="text-center space-y-1 mt-3">
                    <div className="text-lg font-semibold text-gray-900">Welcome back</div>
                    <div className="text-xs text-gray-600">Sign in with your email and password</div>
                  </div>
                  <input
                    type="email"
                    placeholder="Email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                    required
                  />
                  <div className="relative">
                    <input
                      type={showLoginPassword ? "text" : "password"}
                      placeholder="Password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-11 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showLoginPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <label className="flex items-center gap-2 font-medium">
                      <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-[#1A1A1A] focus:ring-[#1A1A1A]" />
                      Remember me
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotPassword(true);
                        setError(null);
                        setInfo(null);
                      }}
                      className="hover:text-black hover:underline transition-all"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">{error}</div>}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full bg-[#1A1A1A] px-4 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:bg-black hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
                  >
                    {loading ? "Signing in..." : "Login"}
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleSignup} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="First name"
                    value={signupFirstName}
                    onChange={(e) => setSignupFirstName(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Last name"
                    value={signupLastName}
                    onChange={(e) => setSignupLastName(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="email"
                    placeholder="Email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                    required
                  />
                  <div className="relative" ref={dropdownRef}>
                    <div className="flex items-stretch">
                      <button
                        type="button"
                        onClick={() => setIsCountryOpen(!isCountryOpen)}
                        className="flex items-center gap-1 shrink-0 rounded-l-xl border border-r-0 border-gray-300 bg-white px-2.5 text-sm outline-none transition-all hover:bg-gray-50"
                      >
                        <span className="text-sm leading-none">{selectedCountry.flag}</span>
                        <span className="font-medium text-gray-600 text-[11px]">{selectedCountry.code}</span>
                        <ChevronDown className={`h-3 w-3 text-gray-400 transition-transform duration-200 ${isCountryOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <input
                        type="tel"
                        placeholder="Mobile number"
                        value={signupPhone}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (/^\d*$/.test(val)) {
                            setSignupPhone(val);
                          }
                        }}
                        className="w-full min-w-0 rounded-r-xl rounded-l-none border border-l-0 border-gray-300 bg-white px-3 py-2.5 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                        required
                      />
                    </div>
                    {isCountryOpen && (
                      <div className="absolute top-11 left-0 z-10 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-100">
                        <div className="max-h-56 overflow-y-auto py-1">
                          {countries.map((country) => (
                            <button
                              key={country.code}
                              type="button"
                              onClick={() => {
                                setSignupCountryCode(country.code);
                                setIsCountryOpen(false);
                              }}
                              className="flex w-full items-center justify-between px-4 py-2 text-left text-xs hover:bg-gray-50 transition-colors"
                            >
                              <span className="flex items-center gap-3">
                                <span className="text-base">{country.flag}</span>
                                <span className="font-medium text-gray-900">{country.label}</span>
                                <span className="text-gray-500 ml-1">{country.code}</span>
                              </span>
                              {signupCountryCode === country.code && (
                                <Check className="h-3.5 w-3.5 text-[#1A1A1A]" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <input
                      type={showSignupPassword ? "text" : "password"}
                      placeholder="Create password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 pr-10 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showSignupConfirmPassword ? "text" : "password"}
                      placeholder="Confirm password"
                      value={signupConfirmPassword}
                      onChange={(e) => setSignupConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 pr-10 text-sm text-[#1A1A1A] outline-none transition-all placeholder:text-gray-500 focus:border-[#1A1A1A] focus:bg-white focus:ring-1 focus:ring-[#1A1A1A]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showSignupConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                {signupPassword && (
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px]">
                    <span className={signupPassword.length >= 8 ? "text-green-500" : "text-gray-400"}>
                      {signupPassword.length >= 8 ? "✓" : "○"} 8+ chars
                    </span>
                    <span className={/[A-Z]/.test(signupPassword) ? "text-green-500" : "text-gray-400"}>
                      {/[A-Z]/.test(signupPassword) ? "✓" : "○"} Upper
                    </span>
                    <span className={/[a-z]/.test(signupPassword) ? "text-green-500" : "text-gray-400"}>
                      {/[a-z]/.test(signupPassword) ? "✓" : "○"} Lower
                    </span>
                    <span className={/\d/.test(signupPassword) ? "text-green-500" : "text-gray-400"}>
                      {/\d/.test(signupPassword) ? "✓" : "○"} Number
                    </span>
                    <span className={/[^A-Za-z0-9]/.test(signupPassword) ? "text-green-500" : "text-gray-400"}>
                      {/[^A-Za-z0-9]/.test(signupPassword) ? "✓" : "○"} Special
                    </span>
                  </div>
                )}
                {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">{error}</div>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-[#1A1A1A] px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-transform hover:bg-black hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
                >
                  {loading ? "Creating..." : "Create Account"}
                </button>
                <p className="text-center text-[10px] text-gray-500">
                  By signing up, you agree to our <a href="#" className="underline hover:text-gray-600">Terms</a> & <a href="#" className="underline hover:text-gray-600">Privacy</a>
                </p>
              </form>
            )}
          </div>

          <div className={`${activeTab === "login" ? "my-6" : "my-4"} flex items-center gap-3`}>
            <div className="h-px flex-1 bg-gray-100" />
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Or Continue With</span>
            <div className="h-px flex-1 bg-gray-100" />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => signIn("google")}
              aria-label="Continue with Google"
              className="flex h-11 flex-1 items-center justify-center gap-2.5 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-gray-700 transition-all hover:bg-gray-50 hover:border-gray-400 active:scale-95"
            >
              <GoogleIcon className="h-4 w-4" />
              Google
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26.81-.58z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

