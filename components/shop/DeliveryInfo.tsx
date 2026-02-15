"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { MapPin, X, Loader2, ChevronRight, Plus, Home, Briefcase } from "lucide-react";

type DeliveryData = {
  loading: boolean;
  serviceable: boolean | null;
  estimatedDays: number | null;
  etd: string | null;
  courierName: string | null;
};

type Address = {
  id: string;
  name: string;
  phone: string;
  line1: string;
  locality: string | null;
  city: string;
  state: string;
  pincode: string;
  type: string;
  isDefault: boolean;
};

export default function DeliveryInfo() {
  const { data: session } = useSession();
  const [pincode, setPincode] = useState<string>("");
  const [locationLabel, setLocationLabel] = useState<string>("");
  const [delivery, setDelivery] = useState<DeliveryData>({
    loading: false,
    serviceable: null,
    estimatedDays: null,
    etd: null,
    courierName: null,
  });

  const [showPopup, setShowPopup] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [pincodeInput, setPincodeInput] = useState("");
  const [pincodeError, setPincodeError] = useState("");

  const fetchDelivery = useCallback(async (postcode: string) => {
    if (!postcode || !/^\d{6}$/.test(postcode)) return;

    setDelivery((prev) => ({ ...prev, loading: true }));

    try {
      const res = await fetch(
        `/api/shiprocket/serviceability?delivery_postcode=${postcode}`
      );
      const data = await res.json();
      setDelivery({
        loading: false,
        serviceable: data.serviceable,
        estimatedDays: data.estimatedDays,
        etd: data.etd,
        courierName: data.courierName,
      });
    } catch {
      setDelivery({
        loading: false,
        serviceable: false,
        estimatedDays: null,
        etd: null,
        courierName: null,
      });
    }
  }, []);

  // On mount: load saved pincode or fetch default address
  useEffect(() => {
    const savedPincode = localStorage.getItem("delivery_pincode");
    const savedLabel = localStorage.getItem("delivery_location");

    if (savedPincode) {
      setPincode(savedPincode);
      setLocationLabel(savedLabel || savedPincode);
      fetchDelivery(savedPincode);
    } else if (session?.user) {
      // Fetch default address
      fetch("/api/account")
        .then((r) => r.json())
        .then((data) => {
          if (data?.addresses?.length) {
            const defaultAddr =
              data.addresses.find((a: Address) => a.isDefault) ||
              data.addresses[0];
            const pc = defaultAddr.pincode;
            const label = `${defaultAddr.name} - ${defaultAddr.city} ${pc}`;
            setPincode(pc);
            setLocationLabel(label);
            localStorage.setItem("delivery_pincode", pc);
            localStorage.setItem("delivery_location", label);
            fetchDelivery(pc);
          }
        })
        .catch(() => {});
    }
  }, [session, fetchDelivery]);

  const selectAddress = (addr: Address) => {
    const pc = addr.pincode;
    const label = `${addr.name} - ${addr.city} ${pc}`;
    setPincode(pc);
    setLocationLabel(label);
    localStorage.setItem("delivery_pincode", pc);
    localStorage.setItem("delivery_location", label);
    fetchDelivery(pc);
    setShowPopup(false);
  };

  const applyPincode = () => {
    setPincodeError("");
    if (!/^\d{6}$/.test(pincodeInput)) {
      setPincodeError("Enter a valid 6-digit pincode");
      return;
    }
    const pc = pincodeInput;
    const label = pc;
    setPincode(pc);
    setLocationLabel(label);
    localStorage.setItem("delivery_pincode", pc);
    localStorage.setItem("delivery_location", label);
    fetchDelivery(pc);
    setShowPopup(false);
    setPincodeInput("");
  };

  const openPopup = async () => {
    setShowPopup(true);
    setPincodeInput("");
    setPincodeError("");

    if (session?.user) {
      setLoadingAddresses(true);
      try {
        const res = await fetch("/api/account");
        const data = await res.json();
        setAddresses(data?.addresses || []);
      } catch {
        setAddresses([]);
      }
      setLoadingAddresses(false);
    }
  };

  const formatEtd = (etd: string | null) => {
    if (!etd) return null;
    try {
      const date = new Date(etd);
      return date.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "short",
      });
    } catch {
      return etd;
    }
  };

  return (
    <>
      {/* Delivery info display */}
      <div className="mb-4">
        {delivery.loading ? (
          <div className="flex items-center gap-2 text-[14px] text-[#565959]">
            <Loader2 className="w-4 h-4 animate-spin" />
            Checking delivery...
          </div>
        ) : delivery.serviceable && delivery.etd ? (
          <div className="text-[14px] text-[#0F1111]">
            FREE delivery{" "}
            <span className="font-bold">{formatEtd(delivery.etd)}</span>
            {delivery.estimatedDays && (
              <span className="text-[#565959]">
                {" "}
                ({delivery.estimatedDays} day
                {delivery.estimatedDays > 1 ? "s" : ""})
              </span>
            )}
          </div>
        ) : delivery.serviceable === false && pincode ? (
          <div className="text-[14px] text-[#CC0C39]">
            Delivery not available for this pincode
          </div>
        ) : null}

        {/* Deliver to / Select location */}
        <div
          onClick={openPopup}
          className="text-[#007185] hover:text-[#C7511F] hover:underline cursor-pointer flex items-center gap-1 mt-1 text-[14px]"
        >
          <MapPin className="w-3 h-3" />
          {pincode ? (
            <>Deliver to {locationLabel}</>
          ) : (
            <>Select delivery location</>
          )}
        </div>
      </div>

      {/* Location Chooser Popup */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[80vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="text-[16px] font-bold text-[#0F1111]">
                Choose your location
              </h3>
              <button
                onClick={() => setShowPopup(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-5 py-4">
              {/* Saved Addresses */}
              {session?.user && (
                <div className="mb-5">
                  <p className="text-[13px] text-[#565959] mb-3">
                    Select a delivery address
                  </p>

                  {loadingAddresses ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                    </div>
                  ) : addresses.length > 0 ? (
                    <div className="space-y-2">
                      {addresses.map((addr) => (
                        <button
                          key={addr.id}
                          onClick={() => selectAddress(addr)}
                          className={`w-full text-left px-3 py-3 rounded-lg border transition-colors ${
                            pincode === addr.pincode &&
                            locationLabel.includes(addr.name)
                              ? "border-[#007185] bg-[#F0FAFB]"
                              : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            {addr.type === "WORK" ? (
                              <Briefcase className="w-3.5 h-3.5 text-[#565959]" />
                            ) : (
                              <Home className="w-3.5 h-3.5 text-[#565959]" />
                            )}
                            <span className="text-[13px] font-bold text-[#0F1111]">
                              {addr.name}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[10px] bg-gray-100 text-[#565959] px-1.5 py-0.5 rounded">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-[#565959] line-clamp-1 pl-5.5">
                            {addr.line1}, {addr.city}, {addr.state} -{" "}
                            {addr.pincode}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[13px] text-[#565959] text-center py-3">
                      No saved addresses
                    </p>
                  )}

                  {/* Add an address */}
                  <button
                    onClick={() =>
                      window.open("/account?tab=addresses", "_blank")
                    }
                    className="flex items-center gap-2 text-[13px] text-[#007185] hover:text-[#C7511F] hover:underline mt-3 px-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add an address
                  </button>
                </div>
              )}

              {/* Divider */}
              {session?.user && (
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 border-t border-gray-200"></div>
                  <span className="text-[12px] text-[#565959]">or</span>
                  <div className="flex-1 border-t border-gray-200"></div>
                </div>
              )}

              {/* Pincode input */}
              <div>
                <p className="text-[13px] text-[#565959] mb-2">
                  Enter an Indian pincode
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) => {
                      setPincodeInput(e.target.value.replace(/\D/g, ""));
                      setPincodeError("");
                    }}
                    onKeyDown={(e) => e.key === "Enter" && applyPincode()}
                    placeholder="e.g. 110001"
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-[14px] text-[#0F1111] placeholder:text-gray-400 focus:outline-none focus:border-[#007185] focus:ring-1 focus:ring-[#007185]"
                  />
                  <button
                    onClick={applyPincode}
                    className="px-4 py-2 bg-[#FFD814] hover:bg-[#F7CA00] rounded-lg text-[13px] font-medium text-[#0F1111] transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {pincodeError && (
                  <p className="text-[12px] text-[#CC0C39] mt-1">
                    {pincodeError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
