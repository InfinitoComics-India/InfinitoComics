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

const CookiePolicy = () => {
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
          <h1 className="text-4xl font-bold text-gray-900">🍪 Cookie Policy</h1>
          <p className="text-sm text-gray-500 mb-2 font-bold">
            Effective Date: 15th December, 2026
          </p>
          <p className="text-gray-700 text-lg">
            This policy explains how Infinito Comics uses cookies and similar technologies including localStorage and session tokens across our platform.
          </p>
        </motion.div>

        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-red-600 font-medium border-b pb-2">
          <Link to="/" className="hover:underline transition-colors duration-300">Home</Link>
          <span>›</span>
          <span className="text-black font-bold">Cookie Policy</span>
        </div>

        {/* Sections */}
        <div className="space-y-8">

          <Section title="What Are Cookies" icon="📋">
            <p>
              Cookies are small text files placed on your device when you visit a website. They help the website remember your preferences, keep you logged in, and understand how you use the site.
            </p>
            <p>
              Infinito Comics uses cookies and similar technologies including <strong>localStorage</strong> (browser storage) and <strong>session tokens</strong> across all its platforms — infinitohq.com, admin.infinitohq.com, research.infinitohq.com, foundation.infinitohq.com, and shop.infinitohq.com.
            </p>
          </Section>

          <Section title="Types of Cookies We Use" icon="🗂️">
            <div className="space-y-6">

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">A. Strictly Necessary Cookies</h3>
                <p className="text-gray-600 text-sm mb-3">These cookies are essential for the website to function. Without them, you cannot log in or use core features. <strong>These cannot be disabled.</strong></p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="bg-red-50">
                        <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Cookie / Storage Key</th>
                        <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Purpose</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-200 px-4 py-2 font-mono text-xs">authToken</td>
                        <td className="border border-gray-200 px-4 py-2">Stores your JWT authentication token to keep you logged in</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border border-gray-200 px-4 py-2 font-mono text-xs">user</td>
                        <td className="border border-gray-200 px-4 py-2">Stores your basic user profile data for display purposes</td>
                      </tr>
                      <tr>
                        <td className="border border-gray-200 px-4 py-2 font-mono text-xs">authtoken (Research)</td>
                        <td className="border border-gray-200 px-4 py-2">Keeps you logged in on the Research portal</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border border-gray-200 px-4 py-2 font-mono text-xs">cart</td>
                        <td className="border border-gray-200 px-4 py-2">Stores your shopping cart items between sessions</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">B. Functional Cookies</h3>
                <p className="text-gray-600 text-sm mb-3">These cookies remember your preferences and improve your experience.</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="bg-red-50">
                        <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Cookie / Storage Key</th>
                        <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Purpose</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-200 px-4 py-2 font-mono text-xs">admin_sidebar_scroll</td>
                        <td className="border border-gray-200 px-4 py-2">Remembers your scroll position in the Admin sidebar</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border border-gray-200 px-4 py-2 font-mono text-xs">membershipType</td>
                        <td className="border border-gray-200 px-4 py-2">Remembers your subscription plan for display</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">C. Analytics Cookies</h3>
                <p className="text-gray-600 text-sm">We may use analytics tools to understand how users interact with our platform — which pages are visited, how long users stay, and what features are used. This data is anonymous and helps us improve the product. If we add third-party analytics tools, this policy will be updated.</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">D. Payment and Third-Party Cookies</h3>
                <p className="text-gray-600 text-sm">When you make a payment through <strong>Razorpay</strong>, Razorpay may set its own cookies for fraud prevention and payment processing, governed by <a href="https://razorpay.com/privacy" target="_blank" rel="noopener noreferrer" className="text-red-600 underline">Razorpay's privacy policy</a>. When you use OAuth login (Google/Facebook/Apple), those providers may set their own cookies.</p>
              </div>

            </div>
          </Section>

          <Section title="localStorage vs Cookies" icon="💾">
            <p>
              Infinito Comics primarily uses browser <strong>localStorage</strong> rather than traditional HTTP cookies for storing session and user data. localStorage is not transmitted to our servers on every request and is only accessible by our website on your device.
            </p>
            <p>
              Data stored in localStorage includes your authentication token, user profile, cart items, and subscription status. This data is cleared when you log out or clear your browser storage.
            </p>
          </Section>

          <Section title="How Long Do Cookies Last" icon="⏳">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-red-50">
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Type</th>
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Authentication tokens (JWT)</td>
                    <td className="border border-gray-200 px-4 py-2">7 days (then auto-expired and you are logged out)</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Session data</td>
                    <td className="border border-gray-200 px-4 py-2">Until you close your browser or log out</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Cart data</td>
                    <td className="border border-gray-200 px-4 py-2">Until you clear localStorage or place an order</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="Managing Cookies" icon="⚙️">
            <p>You can control and manage cookies and localStorage through your browser settings:</p>
            <ul className="list-disc pl-5 text-gray-700 space-y-1">
              <li><strong>Chrome:</strong> Settings &gt; Privacy and Security &gt; Clear browsing data</li>
              <li><strong>Firefox:</strong> Settings &gt; Privacy and Security &gt; Cookies and Site Data</li>
              <li><strong>Safari:</strong> Preferences &gt; Privacy &gt; Manage Website Data</li>
              <li><strong>Edge:</strong> Settings &gt; Privacy, search and services &gt; Clear browsing data</li>
            </ul>
            <p className="text-sm text-red-600 font-medium mt-2">
              ⚠️ Please note that disabling strictly necessary cookies or clearing authentication storage will log you out of Infinito Comics and may affect core functionality.
            </p>
          </Section>

          <Section title="Updates to This Policy" icon="🔄">
            <p>
              We may update this Cookie Policy as we add new features, analytics tools, or third-party integrations. Changes will be posted on this page with an updated effective date.
            </p>
          </Section>

          <Section title="Contact" icon="📧">
            <p><strong>Email:</strong> support@infinitohq.com</p>
          </Section>

        </div>

        {/* Footer Quote */}
        <motion.div
          className="pt-8 border-t text-center text-gray-600 italic text-sm"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          "We use only what is necessary to give you the best Infinito experience."
        </motion.div>
      </div>
    </div>
  );
};

export default CookiePolicy;
