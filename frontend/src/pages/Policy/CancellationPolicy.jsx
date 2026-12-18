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

const CancellationPolicy = () => {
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
          <h1 className="text-4xl font-bold text-gray-900">❌ Cancellation & Subscription Policy</h1>
          <p className="text-sm text-gray-500 mb-2 font-bold">
            Effective Date: 15th December, 2026
          </p>
          <p className="text-gray-700 text-lg">
            This policy covers the cancellation of subscriptions, pre-orders, and shop orders placed on Infinito Comics. Please read this carefully before making a purchase.
          </p>
        </motion.div>

        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-red-600 font-medium border-b pb-2">
          <Link to="/" className="hover:underline transition-colors duration-300">Home</Link>
          <span>›</span>
          <span className="text-black font-bold">Cancellation Policy</span>
        </div>

        {/* Sections */}
        <div className="space-y-8">

          <Section title="Subscription Plans" icon="📋">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-red-50">
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Plan</th>
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Billing Cycle</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Infinito Monthly</td>
                    <td className="border border-gray-200 px-4 py-2">Billed every 30 days</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Infinito Half Year</td>
                    <td className="border border-gray-200 px-4 py-2">Billed every 6 months</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Infinito Annual</td>
                    <td className="border border-gray-200 px-4 py-2">Billed every 12 months</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Infinito Ultimate</td>
                    <td className="border border-gray-200 px-4 py-2">As per plan selected</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Research Access</td>
                    <td className="border border-gray-200 px-4 py-2">As per plan selected</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-600">By subscribing, you authorise Infinito Comics to charge your payment method automatically at the start of each billing cycle until you cancel.</p>
          </Section>

          <Section title="How to Cancel a Subscription" icon="🔧">
            <p>You can cancel your subscription at any time:</p>
            <ol className="list-decimal pl-5 text-gray-700 space-y-2">
              <li>Log into your account at <strong>infinitohq.com</strong></li>
              <li>Go to <strong>Dashboard &gt; Subscription</strong></li>
              <li>Click <strong>"Cancel Subscription"</strong></li>
              <li>Confirm the cancellation</li>
            </ol>
            <p className="mt-2">Alternatively, email us at <strong>support@infinitohq.com</strong> with your registered email address and request cancellation. We will process your request within <strong>2 business days</strong>.</p>
          </Section>

          <Section title="Cancellation Timing and Access" icon="⏰">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-red-50">
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">When You Cancel</th>
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">What Happens</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Before the next billing date</td>
                    <td className="border border-gray-200 px-4 py-2">You will not be charged again. Access continues until the end of your current paid period.</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">After being charged for a new period</td>
                    <td className="border border-gray-200 px-4 py-2">The charge for the current period is non-refundable. Access continues until the end of that period.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-500 mt-2">We do not offer prorated refunds for partial months or periods. Once a billing cycle has started, you retain access for the full period.</p>
          </Section>

          <Section title="Shop Order Cancellation" icon="🛒">
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-1">Before Dispatch</h3>
                <p className="text-sm text-green-700">Orders can be cancelled within <strong>24 hours</strong> of placing them by emailing support@infinitohq.com. Full refund will be processed within 5–7 business days to the original payment method.</p>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-800 mb-1">After Dispatch</h3>
                <p className="text-sm text-yellow-700">Orders <strong>cannot be cancelled</strong> once dispatched. If you no longer want the item, please follow the return process under our <Link to="/refund-policy" className="text-red-600 underline">Refund Policy</Link>.</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-1">Pre-orders (Infinito Ultimate Kit)</h3>
                <p className="text-sm text-blue-700">Pre-orders can be cancelled up to <strong>7 days before</strong> the stated dispatch date. Full refund will be processed within 7–10 business days.</p>
              </div>
            </div>
          </Section>

          <Section title="Auto-Renewal Notice" icon="🔁">
            <p>
              All subscription plans are set to <strong>auto-renew by default</strong>. You will receive an email reminder <strong>7 days before</strong> your renewal date.
            </p>
            <p>If you do not wish to renew, cancel before the renewal date as described above.</p>
          </Section>

          <Section title="Pausing a Subscription" icon="⏸️">
            <p>
              We do not currently offer a pause feature for subscriptions. If you need a break, cancel your current plan and re-subscribe when you are ready. Your reading history and account data will be retained.
            </p>
          </Section>

          <Section title="Cancellation by Infinito Comics" icon="🚫">
            <p>Infinito Comics reserves the right to cancel your subscription or order in the following circumstances:</p>
            <ul className="list-disc pl-5 text-gray-700 space-y-1">
              <li>Fraudulent or unauthorised payment</li>
              <li>Violation of our Terms of Use or any other policy</li>
              <li>Inability to deliver to your location</li>
              <li>Technical or operational errors during order processing</li>
            </ul>
            <p>In such cases, a <strong>full refund</strong> will be processed to your original payment method.</p>
          </Section>

          <Section title="Contact for Cancellation Queries" icon="📧">
            <p><strong>Email:</strong> support@infinitohq.com</p>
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
          "You are always in control of your Infinito subscription."
        </motion.div>
      </div>
    </div>
  );
};

export default CancellationPolicy;
