import React, { createContext, useContext, useState, useEffect } from "react";
import checkoutService from "../services/Customer/checkoutService";
import { normalizeAddress, toAddressPayload } from "../services/Customer/addressService";

const CheckoutFlowContext = createContext(null);

export function CheckoutFlowProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState("address"); // "address" | "payment" | "review" | "processing" | "processing_done" | "success"
  
  // Addresses (Endpoint 1 & 2)
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  // Payment Selection (Step 2)
  const [selectedPayment, setSelectedPayment] = useState("cod");
  const [selectedUpiApp, setSelectedUpiApp] = useState("");
  const [customUpiId, setCustomUpiId] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });

  // Cart summary for Review Step (Endpoint 3)
  const [cartSummary, setCartSummary] = useState(null);
  const [loadingCartSummary, setLoadingCartSummary] = useState(false);

  // Order & Payment state (Endpoints 4, 5, 6, 7)
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentResult, setPaymentResult] = useState(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  /**
   * Endpoint 1: GET /api/addresses/me
   * Fetches customer's saved addresses using .then(), .catch(), .finally()
   */
  const loadAddresses = () => {
    setLoadingAddresses(true);
    checkoutService
      .getAddresses()
      .then((res) => {
        const rawList = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : [];
        const normalized = rawList.map(normalizeAddress).filter(Boolean);
        setSavedAddresses(normalized);

        // Select the default address first, or the first available address
        if (normalized.length > 0) {
          const defaultAddr = normalized.find((a) => a.default || a.isDefault || a.defaultAddress) || normalized[0];
          setSelectedAddress(defaultAddr);
        } else {
          setSelectedAddress(null);
        }
      })
      .catch((err) => {
        console.warn("[CheckoutFlowContext] Could not load saved addresses:", err?.message);
      })
      .finally(() => {
        setLoadingAddresses(false);
      });
  };

  /**
   * Endpoint 2: POST /api/addresses
   * Creates new delivery address using .then(), .catch(), .finally()
   */
  const addNewAddress = (formValues, onSuccess = () => {}, onError = () => {}) => {
    setIsSavingAddress(true);
    setCheckoutError("");
    const payload = toAddressPayload(formValues);

    return checkoutService
      .createAddress(payload)
      .then((res) => {
        const rawSaved = res?.data?.data || res?.data || res;
        const normalized = normalizeAddress(rawSaved);
        if (normalized) {
          setSavedAddresses((prev) => [normalized, ...prev]);
          setSelectedAddress(normalized);
          onSuccess(normalized);
          return normalized;
        }
      })
      .catch((err) => {
        const msg = err?.response?.data?.message || err?.message || "Failed to save address";
        setCheckoutError(msg);
        onError(msg);
        throw err;
      })
      .finally(() => {
        setIsSavingAddress(false);
      });
  };

  /**
   * Endpoint 3: GET /api/cart?coupon=CODE
   * Fetches latest cart totals and line issues using .then(), .catch(), .finally()
   */
  const loadCartSummary = (couponCode = null) => {
    setLoadingCartSummary(true);
    checkoutService
      .getCartSummary(couponCode)
      .then((res) => {
        const cartData = res?.data?.data || res?.data || res;
        if (cartData) {
          setCartSummary(cartData);
        }
      })
      .catch((err) => {
        console.warn("[CheckoutFlowContext] Could not fetch cart summary:", err?.message);
      })
      .finally(() => {
        setLoadingCartSummary(false);
      });
  };

  // When checkout modal opens, fetch address list and cart summary
  const openFlow = (activeCoupon = null) => {
    setStep("address");
    setSelectedPayment("cod");
    setCheckoutError("");
    setPlacedOrder(null);
    setPaymentResult(null);
    setIsOpen(true);
    loadAddresses();
    loadCartSummary(activeCoupon);
  };

  const closeFlow = () => {
    setIsOpen(false);
  };

  const resetFlow = () => {
    setIsOpen(false);
    setStep("address");
    setSelectedPayment("cod");
    setPlacedOrder(null);
    setPaymentResult(null);
    setCheckoutError("");
  };

  const goToPayment = () => {
    setStep("payment");
  };

  const goToReview = () => {
    setStep("review");
  };

  /**
   * Place Order & Process Payment (Endpoints 4, 5, 7)
   * Chains Endpoint 4 (POST /checkout), then Endpoint 5 (POST /payments)
   * Using strict .then(), .catch(), .finally() methods
   */
  const executePlaceOrder = (couponCode = null, navigate = null) => {
    if (!selectedAddress?.id) {
      setCheckoutError("Please select a delivery address.");
      setStep("address");
      return;
    }

    setIsPlacingOrder(true);
    setCheckoutError("");
    setStep("processing");

    // Endpoint 4: POST /checkout (COD is active)
    const finalCoupon =
      couponCode && typeof couponCode === "string" && couponCode.trim().length > 0
        ? couponCode.trim()
        : null;

    const checkoutPayload = {
      addressId: Number(selectedAddress.id),
      paymentMethod: "COD",
      couponCode: finalCoupon,
    };

    checkoutService
      .placeOrder(checkoutPayload)
      .then((checkoutRes) => {
        const orderData = checkoutRes?.data?.data || checkoutRes?.data || checkoutRes;
        setPlacedOrder(orderData);
        const orderId = orderData?.orderId || orderData?.id;

        if (!orderId) {
          throw new Error("Order was placed, but no Order ID was returned.");
        }

        // Endpoint 5: POST /payments with orderId from Endpoint 4 (COD)
        const paymentPayload = {
          orderId: Number(orderId),
          paymentMethod: "COD",
          gateway: "MANUAL",
          transactionReference: `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        };

        return checkoutService
          .createPayment(paymentPayload)
          .then((paymentRes) => {
            const payData = paymentRes?.data?.data || paymentRes?.data || paymentRes;
            setPaymentResult(payData);

            // Notify cart and orders components immediately
            window.dispatchEvent(new Event("amihive:orders-changed"));

            // Endpoint 7: GET /cart/count to refresh global header badge
            checkoutService
              .getCartCount()
              .then((countRes) => {
                const count = countRes?.data?.data?.count ?? countRes?.data?.count ?? countRes?.data ?? 0;
                window.dispatchEvent(new CustomEvent("amihive:cart-changed", { detail: { count } }));
              })
              .catch(() => {
                window.dispatchEvent(new Event("amihive:cart-changed"));
              });

            // Smooth UX transition to processing_done then success screen
            setStep("processing_done");
            setTimeout(() => {
              setStep("success");
            }, 1200);
          })
          .catch((payErr) => {
            // Note 3: If endpoint 4 works but endpoint 5 fails, order is already created.
            console.error("[CheckoutFlowContext] Payment initiation error:", payErr);
            const payErrMsg =
              payErr?.message ||
              payErr?.response?.data?.message ||
              payErr?.raw?.response?.data?.message ||
              "Payment initiation pending. Your order has been placed.";
            setCheckoutError(payErrMsg);
            // Even if payment has pending confirmation, show success screen with order number
            setStep("success");
          });
      })
      .catch((checkoutErr) => {
        // If endpoint 4 fails, revert back to Review step and show error message
        console.error("[CheckoutFlowContext] Order placement error:", checkoutErr);
        const status = checkoutErr?.status || checkoutErr?.response?.status || checkoutErr?.raw?.response?.status;
        const msg =
          checkoutErr?.message ||
          checkoutErr?.response?.data?.message ||
          checkoutErr?.raw?.response?.data?.message ||
          "Failed to place order. Please review your cart.";

        if (status === 401) {
          setCheckoutError("Authentication required. Please sign in to complete your reservation.");
          setStep("review");
          if (navigate) {
            setTimeout(() => {
              closeFlow();
              navigate("/login");
            }, 1600);
          }
        } else {
          setCheckoutError(msg);
          setStep("review");
        }
      })
      .finally(() => {
        setIsPlacingOrder(false);
      });
  };

  return (
    <CheckoutFlowContext.Provider
      value={{
        isOpen,
        setIsOpen,
        openFlow,
        closeFlow,
        resetFlow,
        step,
        setStep,
        savedAddresses,
        setSavedAddresses,
        selectedAddress,
        setSelectedAddress,
        loadingAddresses,
        isSavingAddress,
        addNewAddress,
        loadAddresses,
        selectedPayment,
        setSelectedPayment,
        selectedUpiApp,
        setSelectedUpiApp,
        customUpiId,
        setCustomUpiId,
        selectedBank,
        setSelectedBank,
        cardDetails,
        setCardDetails,
        cartSummary,
        loadingCartSummary,
        loadCartSummary,
        placedOrder,
        setPlacedOrder,
        paymentResult,
        setPaymentResult,
        isPlacingOrder,
        checkoutError,
        setCheckoutError,
        goToPayment,
        goToReview,
        executePlaceOrder,
      }}
    >
      {children}
    </CheckoutFlowContext.Provider>
  );
}

export function useCheckoutFlow() {
  const context = useContext(CheckoutFlowContext);
  if (!context) {
    throw new Error("useCheckoutFlow must be used within a CheckoutFlowProvider");
  }
  return context;
}

export default CheckoutFlowContext;
