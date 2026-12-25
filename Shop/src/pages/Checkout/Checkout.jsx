import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { 
  Edit2, X, Check, Banknote, ShieldCheck, Sparkles
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getDeliveryAddress,
  saveDeliveryAddress,
  createOrder,
  getLoggedInUserName,
} from "../../services/orderService";
import { FRONTEND_BASE_URL } from "../../utils/constants";
import { removeFromCart, clearCart } from "../../redux/cartSlice";

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [checkoutItems, setCheckoutItems] = useState([]);
  const [checkoutMode, setCheckoutMode] = useState("cart"); // 'single' or 'cart'
  const [address, setAddress] = useState(getDeliveryAddress());

  // Edit address state
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState({
    name: (address.name && address.name.toLowerCase() !== 'aarav sharma') ? address.name : getLoggedInUserName(),
    phone: address.phone ? String(address.phone).replace(/\D/g, '').slice(-10) : "",
    line1: address.line1 || "",
    city: address.city || "",
    state: address.state || "",
    pincode: address.pincode || "",
    country: address.country || "India",
  });

  // Payment view state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const requestInProgress = useRef(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  useEffect(() => {
    try {
      const mode = localStorage.getItem("checkout_mode") || "cart";
      setCheckoutMode(mode);

      const saved = localStorage.getItem("checkout_items");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCheckoutItems(parsed);
          return;
        }
      }

      // Fallback to active cart
      const cartRaw = localStorage.getItem("shop_cart");
      if (cartRaw) {
        const parsedCart = JSON.parse(cartRaw);
        setCheckoutItems(parsedCart);
      }
    } catch (e) {
      console.error("Failed to load checkout items:", e);
    }
  }, []);

  // Subtotal without tax
  const subtotal = useMemo(() => {
    return checkoutItems.reduce((sum, item) => {
      const price = Number(item.product?.price || item.unitPrice || 0);
      const qty = Number(item.quantity || 1);
      return sum + price * qty;
    }, 0);
  }, [checkoutItems]);

  const authUser = useSelector((state) => state.user?.user) || (() => {
    try {
      const u = localStorage.getItem("user");
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  })();

  const isUltimateMember = Boolean(authUser?.hasInfinitoUltimate && new Date(authUser?.infinitoUltimateTo) > new Date());
  const taxAmount = Math.round(subtotal * 18) / 100;
  const shipping = subtotal >= 999 || !checkoutItems.length ? 0 : 50;
  const ultimateDiscountAmount = isUltimateMember ? Math.round(subtotal * 10) / 100 : 0;
  const grandTotal = Math.round((subtotal + taxAmount + shipping - ultimateDiscountAmount) * 100) / 100;

  const handleSaveAddress = (e) => {
    e.preventDefault();
    const cleanPhone = String(addressForm.phone || "").replace(/\D/g, "").slice(-10);
    const cleanPin = String(addressForm.pincode || "").replace(/\D/g, "").slice(0, 6);

    if (!addressForm.name || !addressForm.name.trim()) {
      toast.error("Please enter recipient name");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number");
      return;
    }
    if (!addressForm.line1 || !addressForm.line1.trim()) {
      toast.error("Please enter street address / house number");
      return;
    }
    if (!addressForm.city || !addressForm.city.trim()) {
      toast.error("Please enter city");
      return;
    }
    if (!addressForm.state || !addressForm.state.trim()) {
      toast.error("Please enter state");
      return;
    }
    if (!/^[1-9]\d{5}$/.test(cleanPin)) {
      toast.error("Please enter a valid 6-digit Indian PIN code");
      return;
    }

    const updated = saveDeliveryAddress({
      ...addressForm,
      name: addressForm.name.trim(),
      phone: cleanPhone,
      pincode: cleanPin,
    });
    setAddress(updated);
    setIsEditingAddress(false);
    toast.success("Delivery address updated successfully");
  };

  const handleProceedPayment = () => {
    if (!authUser || !(localStorage.getItem('authtoken') || localStorage.getItem('token'))) {
      toast.error('Please sign in before placing an order.');
      return;
    }
    if (checkoutItems.length === 0) {
      toast.error('No items to checkout');
      return;
    }
    if (!address.name || !address.line1 || !address.city || !address.state || !address.phone || !address.pincode) {
      setIsEditingAddress(true);
      toast.error('Please enter your delivery address.');
      return;
    }
    setShowPaymentModal(true);
  };

  const handleCompletePayment = async () => {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setIsProcessingPayment(true);
    try {
      const snapshot = JSON.stringify({ customer: authUser?.email, items: checkoutItems, address, grandTotal });
      let request = JSON.parse(sessionStorage.getItem('shop_checkout_request') || 'null');
      if (request?.snapshot !== snapshot) {
        request = { snapshot, requestId: crypto.randomUUID() };
        sessionStorage.setItem('shop_checkout_request', JSON.stringify(request));
      }
      const order = await createOrder({ items: checkoutItems, address, paymentMethod: 'COD', expectedTotal: grandTotal, requestId: request.requestId });
      if (checkoutMode === 'cart') {
        dispatch(clearCart());
      } else {
        checkoutItems.forEach(item => dispatch(removeFromCart({ productId: item.productId, size: item.size, color: item.color || item.variant?.color || item.product?.color || "" })));
      }
      sessionStorage.removeItem('shop_checkout_request');
      localStorage.removeItem('checkout_items');
      localStorage.removeItem('checkout_mode');
      setShowPaymentModal(false);
      navigate(`/order-success/${encodeURIComponent(order.id || order.orderId)}`);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Unable to place your order. Please try again.');
    } finally {
      requestInProgress.current = false;
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="bg-white min-h-screen text-black font-sans pb-24">
      <div className="max-w-[1200px] mx-auto px-4 md:px-12 pt-8">
        
        {/* Infinito Ultimate Automatic VIP Member Perk Banner */}
        {isUltimateMember && (
          <div className="mb-8 p-4 bg-gradient-to-r from-amber-500/15 via-red-500/10 to-transparent border-2 border-amber-500/40 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-2xl">👑</span>
              <div>
                <p className="font-black text-xs sm:text-sm uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                  Infinito Ultimate Member Privilege Active
                  <span className="px-2 py-0.5 bg-amber-500 text-black font-extrabold text-[10px] rounded">
                    VIP SUBSCRIBER
                  </span>
                </p>
                <p className="text-xs text-gray-700 mt-0.5">
                  Your 10% subscriber discount has been applied to checkout.
                </p>
              </div>
            </div>
            <span className="font-mono font-black text-amber-800 text-xs sm:text-sm bg-white/80 border border-amber-300 px-3 py-1 rounded">
              -₹{ultimateDiscountAmount.toFixed(2)} OFF
            </span>
          </div>
        )}

        {/* ─── SECTION 1: DELIVER AT THIS ADDRESS (MATCHING SS2) ─── */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl md:text-3xl font-black text-black tracking-wide font-dmsans">
              Deliver At This Address
            </h1>
            <button
              onClick={() => {
                setAddressForm({
                  name: (address.name && address.name.toLowerCase() !== 'aarav sharma') ? address.name : getLoggedInUserName(),
                  phone: address.phone ? String(address.phone).replace(/\D/g, '').slice(-10) : "",
                  line1: address.line1 || "",
                  city: address.city || "",
                  state: address.state || "",
                  pincode: address.pincode || "",
                  country: address.country || "India",
                });
                setIsEditingAddress(true);
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 border border-black hover:bg-black hover:text-white transition text-xs md:text-sm font-bold tracking-wide cursor-pointer shadow-sm"
            >
              <span>Edit</span>
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Address Display Box */}
          <div className="border border-black p-5 md:p-6 bg-white min-h-[100px] flex items-center justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-base md:text-lg font-bold text-black font-dmsans">
                  {(address.name && address.name.toLowerCase() !== 'aarav sharma') ? address.name : getLoggedInUserName()}
                </span>
                {address.phone && (
                  <span className="text-xs md:text-sm font-semibold bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded">
                    📞 {address.phone}
                  </span>
                )}
              </div>
              <p className="text-sm md:text-base font-medium text-gray-800 leading-relaxed whitespace-pre-line">
                {address.formatted || `${address.line1}\n${address.city}, ${address.state}\n${address.pincode}, ${address.country}`}
              </p>
            </div>
          </div>
        </div>

        {/* ─── SECTION 2: INVOICE (MATCHING SS2) ─── */}
        <div className="mb-10">
          <h2 className="text-2xl md:text-3xl font-black text-black tracking-wide font-dmsans mb-4">
            Invoice
          </h2>

          <div className="border border-gray-300 overflow-hidden bg-white shadow-sm">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-gray-300 bg-white">
                  <th className="py-3 px-4 font-bold text-gray-800 w-2/5">Item</th>
                  <th className="py-3 px-4 font-bold text-gray-800 text-center">Qty</th>
                  <th className="py-3 px-4 font-bold text-gray-800 text-right">Price</th>
                  <th className="py-3 px-4 font-bold text-gray-800 text-right">Tax</th>
                  <th className="py-3 px-4 font-bold text-gray-800 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {checkoutItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400">
                      No items selected
                    </td>
                  </tr>
                ) : (
                  checkoutItems.map((item, index) => {
                    const price = Number(item.product?.price || 0);
                    const qty = Number(item.quantity || 1);
                    const rowTotal = price * qty * 1.18;
                    const itemName = item.product?.title || item.product?.name || "INFINITO Premium Tshirt";

                    return (
                      <tr
                        key={`checkout-bill-${item.productId}-${item.size}-${index}`}
                        className="border-b border-gray-200 hover:bg-gray-50/50"
                      >
                        <td className="py-3.5 px-4 font-bold text-black">
                          <div>{itemName} {item.size ? `(${item.size})` : ""}</div>
                          {(item.selectedCharacter || item.product?.selectedCharacter) && (
                            <div className="text-[11px] font-bold text-[#DD1215] mt-0.5">
                              ★ Comic Choice: {item.selectedCharacter || item.product?.selectedCharacter}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center font-medium text-gray-800">
                          {qty}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-gray-800">
                          {price}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-gray-800">
                          18%
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-gray-900">
                          {rowTotal.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })
                )}
                {/* SUB-TOTAL ROW */}
                <tr className="border-t border-gray-200 bg-gray-50/50">
                  <td colSpan={4} className="py-2.5 px-4 font-semibold text-xs md:text-sm text-gray-700 uppercase">
                    Subtotal (Excl. Tax)
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold text-xs md:text-sm text-gray-800">
                    ₹{subtotal.toFixed(2)}
                  </td>
                </tr>

                {/* GST (18%) ROW */}
                <tr className="border-t border-gray-100 bg-gray-50/50">
                  <td colSpan={4} className="py-2 px-4 font-semibold text-xs md:text-sm text-gray-700 uppercase">
                    GST (18%)
                  </td>
                  <td className="py-2 px-4 text-right font-semibold text-xs md:text-sm text-gray-800">
                    ₹{taxAmount.toFixed(2)}
                  </td>
                </tr>

                <tr className="border-t border-gray-100 bg-gray-50/50">
                  <td colSpan={4} className="py-2 px-4 font-semibold text-xs md:text-sm text-gray-700">Shipping</td>
                  <td className="py-2 px-4 text-right font-semibold text-xs md:text-sm">₹{shipping.toFixed(2)}</td>
                </tr>

                {/* INFINITO ULTIMATE MEMBER DISCOUNT ROW */}
                {isUltimateMember && ultimateDiscountAmount > 0 && (
                  <tr className="border-t border-amber-200 bg-amber-50/70">
                    <td colSpan={4} className="py-2.5 px-4 font-bold text-xs md:text-sm text-amber-900">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>👑 Infinito Ultimate VIP Member Discount (10% Auto-Applied)</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-black text-sm md:text-base text-amber-800">
                      -₹{ultimateDiscountAmount.toFixed(2)}
                    </td>
                  </tr>
                )}

                {/* FINAL TOTAL ROW */}
                <tr className="border-t-2 border-black bg-white">
                  <td
                    colSpan={4}
                    className="py-4 px-4 font-black text-sm md:text-base text-black uppercase tracking-wider"
                  >
                    TOTAL PAYABLE
                  </td>
                  <td className="py-4 px-4 text-right font-black text-base md:text-lg text-black">
                    ₹{grandTotal.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-sm text-gray-600">Coupon codes are temporarily unavailable.</p>
          {!authUser && <a href={`${FRONTEND_BASE_URL}/login`} className="block mt-3 underline font-semibold">Sign in to place an order</a>}
        </div>

        {/* ─── SECTION 3: ACTION BUTTONS (CANCEL / PROCEED PAYMENT - SS2) ─── */}
        <div className="flex gap-4 mt-8">
          <button
            onClick={() => navigate("/cart")}
            className="w-1/2 py-3.5 border border-[#DD1215] text-[#DD1215] hover:bg-red-50 font-bold uppercase text-xs md:text-sm tracking-wider transition cursor-pointer text-center"
          >
            Cancel
          </button>
          <button
            onClick={handleProceedPayment}
            className="w-1/2 py-3.5 bg-[#DD1215] hover:bg-red-700 text-white font-bold uppercase text-xs md:text-sm tracking-wider transition cursor-pointer text-center shadow-md"
          >
            Proceed Payment
          </button>
        </div>

      </div>

      {/* ─── MODAL 1: EDIT ADDRESS ─── */}
      {isEditingAddress && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200 mb-4">
              <h3 className="text-lg font-black uppercase tracking-wider text-black">
                Edit Delivery Address
              </h3>
              <button
                onClick={() => setIsEditingAddress(false)}
                className="text-gray-400 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    Recipient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.name}
                    onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                    placeholder="e.g. Full Name"
                    className="w-full border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    Mobile Number (10 digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    placeholder="9876543210"
                    className="w-full border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Street / Area / House No. *
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.line1}
                  onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                  placeholder="Sector 18, House No. 42, Green Park Extension"
                  className="w-full border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    placeholder="Chandigarh"
                    className="w-full border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    placeholder="Punjab"
                    className="w-full border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    PIN Code (6 digits) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={addressForm.pincode}
                    onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                    placeholder="160018"
                    className="w-full border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={addressForm.country}
                    onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                    placeholder="India"
                    className="w-full border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsEditingAddress(false)}
                  className="w-1/2 py-2.5 border border-gray-300 text-gray-700 font-bold uppercase text-xs hover:bg-gray-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-[#DD1215] text-white font-bold uppercase text-xs hover:bg-red-700 transition cursor-pointer"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: PAYMENT PAGE / PAYMENT MODAL ─── */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200 mb-4">
              <div>
                <h3 className="text-lg font-black uppercase tracking-wider text-black">
                  Select Payment Method
                </h3>
                <p className="text-xs text-gray-500">Amount: ₹{grandTotal.toFixed(2)}</p>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-gray-400 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6 p-4 border border-[#DD1215] bg-red-50/50">
              <div className="flex items-center gap-3">
                <Banknote className="w-5 h-5 text-[#DD1215]" />
                <div><p className="font-bold">Cash on Delivery (COD)</p><p className="text-sm text-gray-600">Pay when your order arrives.</p></div>
              </div>
              <p className="mt-3 text-xs text-gray-600">Online payments are temporarily unavailable.</p>
            </div>

            <button
              onClick={handleCompletePayment}
              disabled={isProcessingPayment}
              className="w-full py-4 bg-[#DD1215] hover:bg-red-700 text-white font-black uppercase text-sm tracking-wider transition cursor-pointer shadow-md flex items-center justify-center gap-2"
            >
              {isProcessingPayment ? (
                <span>Placing order…</span>
              ) : (
                <span>Place order · ₹{grandTotal.toFixed(2)}</span>
              )}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span>256-Bit SSL Encrypted &amp; Secure Payment</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Checkout;
