import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Section = ({ title, icon, children }) => (
  <motion.section
    className="bg-white shadow-md hover:shadow-xl rounded-xl p-6 space-y-4 transition-all duration-300"
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6 }}
  >
    <h2 className="text-xl font-semibold text-red-700 flex items-center gap-2">
      <span className="text-2xl">{icon}</span>
      {title}
    </h2>
    {children}
  </motion.section>
);

const ShippingPolicy = () => {
  return (
    <div className="bg-gradient-to-b from-[#fff6f6] via-[#ffeaea] to-white min-h-screen px-4 py-10">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* Hero */}
        <motion.div
          className="text-center space-y-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold text-gray-900">🚚 Shipping Policy</h1>
          <p className="text-sm text-gray-500 mb-2 font-bold">
            Effective Date: 15th December, 2026
          </p>
          <p className="text-gray-700 text-lg">
            Infinito Comics (Miraya Corporation) ships physical merchandise across India including the Infinito Ultimate Kit, Infinito Style merchandise, collectibles, and other physical products listed on our shop.
          </p>
        </motion.div>

        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-red-600 font-medium border-b pb-2">
          <Link to="/" className="hover:underline transition-colors duration-300">Home</Link>
          <span>›</span>
          <span className="text-black font-bold">Shipping Policy</span>
        </div>

        {/* Sections */}
        <div className="space-y-8">

          <Section title="Shipping Coverage" icon="🗺️">
            <p>
              We currently ship to all serviceable pin codes across India. We do not offer international shipping at this time. International shipping will be announced separately when available.
            </p>
            <p>
              If your pin code is not serviceable at the time of order, you will be notified before payment is processed.
            </p>
          </Section>

          <Section title="Order Processing Time" icon="⏱️">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-red-50">
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Order Type</th>
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Processing Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">In-stock merchandise</td>
                    <td className="border border-gray-200 px-4 py-2">1–3 business days</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Pre-order items (e.g. Infinito Ultimate Kit)</td>
                    <td className="border border-gray-200 px-4 py-2">As per pre-order delivery window communicated at time of booking</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Customised or print-on-demand items (Infinito Style)</td>
                    <td className="border border-gray-200 px-4 py-2">5–7 business days</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-500">Orders placed on Sundays or public holidays will be processed on the next business day.</p>
          </Section>

          <Section title="Shipping Timelines" icon="📅">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-red-50">
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Delivery Zone</th>
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Estimated Delivery</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Metro cities (Delhi, Mumbai, Bangalore, Chennai, Hyderabad, Kolkata)</td>
                    <td className="border border-gray-200 px-4 py-2">3–5 business days</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Tier 2 and Tier 3 cities</td>
                    <td className="border border-gray-200 px-4 py-2">5–8 business days</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Remote areas and North-East India</td>
                    <td className="border border-gray-200 px-4 py-2">8–12 business days</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-500">These are estimates and may vary due to courier partner delays, weather conditions, public holidays, or other unforeseen circumstances.</p>
          </Section>

          <Section title="Shipping Charges" icon="💰">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-red-50">
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Order Value</th>
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Shipping Charge</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Orders above ₹999</td>
                    <td className="border border-gray-200 px-4 py-2 text-green-600 font-semibold">Free shipping</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Orders below ₹999</td>
                    <td className="border border-gray-200 px-4 py-2">₹60 flat shipping charge</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Infinito Ultimate Kit (pre-order)</td>
                    <td className="border border-gray-200 px-4 py-2 text-green-600 font-semibold">Free shipping included</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-500">Shipping charges, if applicable, will be shown clearly at checkout before payment.</p>
          </Section>

          <Section title="Infinito Ultimate Kit — Pre-Order Shipping" icon="📦">
            <p>
              The Infinito Ultimate Kit pre-booking window is open at <strong>₹1,999</strong> (25% coupon applicable). Delivery is scheduled for <strong>December 1 to December 31, 2026</strong>. Pre-order customers will receive a shipping confirmation email with tracking details once their order is dispatched.
            </p>
          </Section>

          <Section title="Order Tracking" icon="🔍">
            <p>Once your order is dispatched, you will receive:</p>
            <ul className="list-disc pl-5 text-gray-700 space-y-1">
              <li>An email confirmation with your tracking number</li>
              <li>A link to track your shipment on the courier partner's website</li>
            </ul>
            <p>You can also track your order by logging into your account at <strong>infinitohq.com</strong> and visiting the Orders section.</p>
          </Section>

          <Section title="Delivery Attempts" icon="🔄">
            <p>
              Our courier partner will attempt delivery up to <strong>3 times</strong>. If delivery is unsuccessful after 3 attempts, the package will be returned to our warehouse. In such cases:
            </p>
            <ul className="list-disc pl-5 text-gray-700 space-y-1">
              <li>You will be contacted to reschedule delivery</li>
              <li>Re-shipping charges may apply for the second dispatch</li>
            </ul>
          </Section>

          <Section title="Damaged or Incorrect Items" icon="⚠️">
            <p>If you receive a damaged, defective, or incorrect item:</p>
            <ul className="list-disc pl-5 text-gray-700 space-y-1">
              <li>Report the issue within <strong>48 hours</strong> of delivery</li>
              <li>Email us at <strong>support@infinitohq.com</strong> with your order number, a photo of the item, and a description of the issue</li>
              <li>We will arrange a replacement or refund as per our Refund Policy</li>
            </ul>
          </Section>

          <Section title="Lost Shipments" icon="🔎">
            <p>If your order shows as delivered but you have not received it:</p>
            <ul className="list-disc pl-5 text-gray-700 space-y-1">
              <li>Wait 24 hours as deliveries can sometimes be marked early</li>
              <li>Check with neighbours or building security</li>
              <li>Contact us at <strong>support@infinitohq.com</strong> with your order number within <strong>7 days</strong> of the expected delivery date</li>
            </ul>
            <p>We will raise a dispute with the courier partner and resolve the issue within 7–10 business days.</p>
          </Section>

          <Section title="Contact for Shipping Queries" icon="📧">
            <p><strong>Email:</strong> support@infinitohq.com</p>
            <p><strong>Website:</strong> infinitohq.com</p>
            <p><strong>Response time:</strong> Within 2 business days</p>
          </Section>

        </div>

        {/* Footer Quote */}
        <motion.div
          className="pt-8 border-t text-center text-gray-600 italic text-sm"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          "We ensure your Infinito merchandise reaches you safely and on time."
        </motion.div>
      </div>
    </div>
  );
};

export default ShippingPolicy;
