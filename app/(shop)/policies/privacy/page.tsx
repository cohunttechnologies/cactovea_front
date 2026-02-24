import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Cactovea",
  description: "Learn how Cactovea Veganleather Private Limited collects, uses, and protects your personal information.",
  alternates: { canonical: "/policies/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="prose prose-sm max-w-none text-[#333] leading-relaxed">

      <h1 className="text-2xl md:text-3xl font-serif font-semibold text-[#1A1A1A] mb-1 not-prose">Privacy Policy</h1>
      <p className="text-xs text-gray-400 mb-8 not-prose">Last updated: February 2026</p>

      <p className="not-prose text-sm text-gray-500 mb-8 leading-relaxed">
        This Privacy Policy describes how <strong className="text-[#1A1A1A]">CACTOVEA VEGANLEATHER PRIVATE LIMITED</strong> (&ldquo;Cactovea&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) collects, uses, and protects the information you provide when you visit <strong>cactovea.com</strong> and place orders with us. By using our website, you consent to the practices described in this policy.
      </p>

      <div className="space-y-8 not-prose">

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">1. Information We Collect</h2>
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">Personal Information</h3>
          <p className="text-sm text-gray-600 mb-2">When you create an account, place an order, or contact us, we may collect:</p>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Full name and email address</li>
            <li>Phone number</li>
            <li>Billing and shipping address</li>
            <li>Payment information (processed securely via PhonePe / third-party gateways — we do not store card details)</li>
            <li>Order history and correspondence with us</li>
          </ul>

          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2 mt-4">Automatically Collected Information</h3>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>IP address, browser type, and device information</li>
            <li>Pages visited, time spent, and referral source</li>
            <li>Cookies and similar tracking technologies</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">2. How We Use Your Information</h2>
          <ul className="space-y-1.5 text-sm text-gray-600 list-disc pl-5">
            <li>To process, fulfill, and deliver your orders</li>
            <li>To send order confirmations, shipping updates, and support communications</li>
            <li>To send promotional offers and newsletters (you may unsubscribe anytime)</li>
            <li>To improve our website, products, and customer experience</li>
            <li>To detect and prevent fraudulent transactions</li>
            <li>To comply with legal and regulatory obligations under Indian law</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">3. Sharing of Information</h2>
          <p className="text-sm text-gray-600 mb-3">We do not sell, rent, or trade your personal information. We may share it with:</p>
          <div className="space-y-2">
            {[
              { label: "Logistics Partners", detail: "Delhivery, BlueDart, and other courier services to fulfill and track your delivery." },
              { label: "Payment Gateways", detail: "PhonePe and other authorized payment processors to securely handle transactions." },
              { label: "Analytics Providers", detail: "To understand website usage and improve our services (data is anonymized)." },
              { label: "Legal Authorities", detail: "When required by law, court order, or government regulation." },
              { label: "Business Transfers", detail: "In the event of a merger, acquisition, or sale of company assets." },
            ].map(({ label, detail }) => (
              <div key={label} className="flex gap-3 bg-[#FAFAFA] rounded-xl px-4 py-3">
                <div className="w-1.5 h-1.5 rounded-full bg-[#5C7A65] mt-2 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[#1A1A1A]">{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">4. Cookies</h2>
          <p className="text-sm text-gray-600">
            We use cookies to remember your session, preferences, and cart items, and to analyze site traffic. You can disable cookies in your browser settings, though some features of our website may not function correctly without them.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">5. Data Security</h2>
          <p className="text-sm text-gray-600">
            We implement industry-standard security measures including SSL/TLS encryption and secure payment processing. While we take every reasonable precaution, no method of data transmission over the internet is 100% secure. We encourage you to use strong passwords and log out after each session.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">6. Data Retention</h2>
          <p className="text-sm text-gray-600">
            We retain your personal information for as long as necessary to fulfill the purposes outlined in this policy, or as required by applicable law. Account data may be retained for up to 5 years after your last transaction for legal and tax compliance purposes.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">7. Your Rights</h2>
          <p className="text-sm text-gray-600 mb-2">You have the right to:</p>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Access, correct, or request deletion of your personal data</li>
            <li>Opt out of marketing communications at any time</li>
            <li>Request a copy of the data we hold about you</li>
            <li>Withdraw consent for data processing</li>
          </ul>
          <p className="text-sm text-gray-600 mt-2">
            To exercise any of these rights, contact us at <a href="mailto:support@cactovea.com" className="text-[#5C7A65] font-medium hover:underline">support@cactovea.com</a>.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">8. Third-Party Links</h2>
          <p className="text-sm text-gray-600">
            Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of those sites. We encourage you to review their privacy policies before providing personal information.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">9. Children&apos;s Privacy</h2>
          <p className="text-sm text-gray-600">
            Our services are not directed to individuals under 18 years of age. We do not knowingly collect personal information from minors. If we become aware that we have collected such data, we will delete it promptly.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">10. Changes to This Policy</h2>
          <p className="text-sm text-gray-600">
            We may update this Privacy Policy from time to time. Changes will be posted on this page with a revised &ldquo;Last updated&rdquo; date. Continued use of our website after any changes constitutes acceptance of the revised policy.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">11. Contact Us</h2>
          <p className="text-sm text-gray-600 mb-3">For any privacy-related questions or requests, please reach out to us:</p>
          <div className="bg-[#F8FAF8] border border-[#E8F0EA] rounded-xl p-4 text-sm space-y-1">
            <p className="font-semibold text-[#1A1A1A]">CACTOVEA VEGANLEATHER PRIVATE LIMITED</p>
            <p className="text-gray-600">Email: <a href="mailto:support@cactovea.com" className="text-[#5C7A65] hover:underline">support@cactovea.com</a></p>
            <p className="text-gray-600">Phone: +91 63752 81556</p>
            <p className="text-gray-500 text-xs">Mon – Fri, 9:30 AM – 6:00 PM IST</p>
          </div>
        </section>

      </div>
    </article>
  );
}
