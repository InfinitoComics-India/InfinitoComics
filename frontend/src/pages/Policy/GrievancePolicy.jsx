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

const GrievancePolicy = () => {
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
          <h1 className="text-4xl font-bold text-gray-900">📞 Grievance Redressal Policy</h1>
          <p className="text-sm text-gray-500 mb-2 font-bold">
            Effective Date: 15th December, 2026
          </p>
          <p className="text-gray-700 text-lg">
            In accordance with the Information Technology Act, 2000 and the IT (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, Infinito Comics has established this Grievance Redressal Policy and appointed a Grievance Officer to address user complaints.
          </p>
        </motion.div>

        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-red-600 font-medium border-b pb-2">
          <Link to="/" className="hover:underline transition-colors duration-300">Home</Link>
          <span>›</span>
          <span className="text-black font-bold">Grievance Redressal Policy</span>
        </div>

        {/* Sections */}
        <div className="space-y-8">

          <Section title="Grievance Officer" icon="👤">
            <div className="bg-red-50 border border-red-100 rounded-xl p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500 font-medium">Name</p>
                  <p className="text-gray-900 font-semibold">Rajan Kumar Sharma</p>
                </div>
                <div>
                  <p className="text-gray-500 font-medium">Designation</p>
                  <p className="text-gray-900 font-semibold">Founder & Grievance Officer, Infinito Comics</p>
                </div>
                <div>
                  <p className="text-gray-500 font-medium">Email</p>
                  <a href="mailto:grievance@infinitohq.com" className="text-red-600 underline font-semibold">grievance@infinitohq.com</a>
                </div>
                <div>
                  <p className="text-gray-500 font-medium">Working Hours</p>
                  <p className="text-gray-900">Monday to Saturday, 10:00 AM – 6:00 PM IST</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-gray-500 font-medium">Address</p>
                  <p className="text-gray-900">Ward No. 07, Chiranjipur, C/O Rajan Kumar Sharma, National Highway-28, Near Human Mandir, Bachhwara, Chiranjipur, Shahpur Paswan Tola, Begusarai, Bihar – 851111</p>
                </div>
              </div>
            </div>
          </Section>

          <Section title="Types of Grievances Covered" icon="📝">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">Account and Access</h3>
                <ul className="list-disc pl-5 text-gray-600 text-sm space-y-1">
                  <li>Inability to log in or access your account</li>
                  <li>Unauthorised access to your account</li>
                  <li>Account suspension or termination disputes</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">Content</h3>
                <ul className="list-disc pl-5 text-gray-600 text-sm space-y-1">
                  <li>Content that violates our community guidelines</li>
                  <li>Copyright infringement or intellectual property disputes</li>
                  <li>Objectionable, offensive, or harmful content on the platform</li>
                  <li>Incorrect or misleading information about products or services</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">Payments and Orders</h3>
                <ul className="list-disc pl-5 text-gray-600 text-sm space-y-1">
                  <li>Incorrect charges or billing disputes</li>
                  <li>Refund not received within the stated timeline</li>
                  <li>Order not delivered or damaged in transit</li>
                  <li>Subscription not activated after payment</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">Privacy and Data</h3>
                <ul className="list-disc pl-5 text-gray-600 text-sm space-y-1">
                  <li>Concerns about how your personal data is being used</li>
                  <li>Request to access, correct, or delete your personal data</li>
                  <li>Suspected data breach or unauthorised use of your information</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">General</h3>
                <ul className="list-disc pl-5 text-gray-600 text-sm space-y-1">
                  <li>Any other complaint related to Infinito Comics' products, services, or conduct</li>
                </ul>
              </div>
            </div>
          </Section>

          <Section title="How to Submit a Grievance" icon="📨">
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-2">Method 1 — Email (Preferred)</h3>
                <p className="text-sm text-blue-700 mb-2">Send an email to <a href="mailto:grievance@infinitohq.com" className="underline font-semibold">grievance@infinitohq.com</a> with the following information:</p>
                <ul className="list-disc pl-5 text-sm text-blue-700 space-y-1">
                  <li>Your full name</li>
                  <li>Registered email address on Infinito Comics</li>
                  <li>Order number or account ID (if applicable)</li>
                  <li>Clear description of the grievance</li>
                  <li>Supporting evidence (screenshots, documents, etc.)</li>
                  <li>Your preferred resolution</li>
                </ul>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-2">Method 2 — Written Complaint</h3>
                <p className="text-sm text-gray-600">Send a written complaint by post to the Grievance Officer at the address listed above.</p>
              </div>
            </div>
          </Section>

          <Section title="Grievance Resolution Timeline" icon="⏱️">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-red-50">
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Stage</th>
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Timeline</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Acknowledgement of grievance</td>
                    <td className="border border-gray-200 px-4 py-2 text-green-700 font-medium">Within 24 hours of receipt</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Initial response or request for more information</td>
                    <td className="border border-gray-200 px-4 py-2">Within 3 business days</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Resolution of grievance</td>
                    <td className="border border-gray-200 px-4 py-2 font-medium">Within 15 days of receipt (as required by IT Rules 2021)</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Complex or escalated grievances</td>
                    <td className="border border-gray-200 px-4 py-2">Up to 30 days with updates every 7 days</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="Escalation" icon="🔼">
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">Consumer Forum</h3>
                <p className="text-sm text-gray-600">You may approach the Consumer Disputes Redressal Commission under the Consumer Protection Act, 2019.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">Cyber Crime</h3>
                <p className="text-sm text-gray-600">For matters related to online fraud, identity theft, or data misuse, you may contact the Cyber Crime Cell at <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="text-red-600 underline">cybercrime.gov.in</a>.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">Legal Action</h3>
                <p className="text-sm text-gray-600">Any disputes that cannot be resolved through the grievance process will be subject to the jurisdiction of courts in <strong>Begusarai, Bihar, India</strong>.</p>
              </div>
            </div>
          </Section>

          <Section title="Content Takedown Requests" icon="🗑️">
            <p>If you believe any content on Infinito Comics infringes your intellectual property rights or violates applicable law:</p>
            <ol className="list-decimal pl-5 text-gray-700 space-y-1 text-sm">
              <li>Send a takedown request to <a href="mailto:grievance@infinitohq.com" className="text-red-600 underline">grievance@infinitohq.com</a></li>
              <li>Include: your name, contact details, the infringing content URL, your intellectual property ownership proof, and a statement that the complaint is made in good faith</li>
              <li>We will acknowledge within 24 hours and act on valid requests within 7 days</li>
            </ol>
          </Section>

          <Section title="Contact Summary" icon="📧">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-red-50">
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Purpose</th>
                    <th className="border border-gray-200 px-4 py-2 font-semibold text-gray-700">Contact</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">General support</td>
                    <td className="border border-gray-200 px-4 py-2"><a href="mailto:support@infinitohq.com" className="text-red-600 underline">support@infinitohq.com</a></td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Grievances and complaints</td>
                    <td className="border border-gray-200 px-4 py-2"><a href="mailto:grievance@infinitohq.com" className="text-red-600 underline">grievance@infinitohq.com</a></td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Legal and IP matters</td>
                    <td className="border border-gray-200 px-4 py-2"><a href="mailto:legal@infinitohq.com" className="text-red-600 underline">legal@infinitohq.com</a></td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Press and media</td>
                    <td className="border border-gray-200 px-4 py-2"><a href="mailto:press@infinitohq.com" className="text-red-600 underline">press@infinitohq.com</a></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

        </div>

        {/* Footer Quote */}
        <motion.div
          className="pt-8 border-t text-center text-gray-600 italic text-sm"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          "Your concerns matter to us. We are committed to resolving every grievance with fairness and transparency."
        </motion.div>
      </div>
    </div>
  );
};

export default GrievancePolicy;
