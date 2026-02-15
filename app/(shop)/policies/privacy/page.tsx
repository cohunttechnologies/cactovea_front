import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Cactovea",
  description: "Privacy Policy for Cactovea - Learn how we collect, use, and protect your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto max-w-3xl px-4 py-12 md:py-16">
        <h1 className="text-3xl md:text-4xl font-serif font-medium text-[#1A1A1A] mb-2">Privacy Policy</h1>
        <p className="text-sm text-gray-400 mb-10">Last updated: February 2026</p>

        <div className="prose prose-sm max-w-none text-[#333] leading-relaxed space-y-8">
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">1. Introduction</h2>
            <p>
              Cactovea (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website <strong>cactovea.com</strong> and make purchases from us.
            </p>
            <p>
              By accessing or using our website, you agree to the terms of this Privacy Policy. If you do not agree, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">2. Information We Collect</h2>
            <p>We may collect the following types of information:</p>
            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">a. Personal Information</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Full name</li>
              <li>Email address</li>
              <li>Phone number</li>
              <li>Shipping and billing address</li>
              <li>Payment details (processed securely via third-party payment gateways)</li>
            </ul>
            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">b. Non-Personal Information</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Browser type and version</li>
              <li>Operating system</li>
              <li>IP address</li>
              <li>Pages visited and time spent on our website</li>
              <li>Referring website or source</li>
            </ul>
            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">c. Cookies & Tracking</h3>
            <p>
              We use cookies and similar tracking technologies to enhance your browsing experience, analyze site traffic, and personalize content. You can control cookie preferences through your browser settings.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">3. How We Use Your Information</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>To process and fulfill your orders</li>
              <li>To communicate with you regarding orders, inquiries, and support</li>
              <li>To send promotional emails and newsletters (you can opt out anytime)</li>
              <li>To improve our website, products, and services</li>
              <li>To prevent fraud and ensure the security of our platform</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">4. Sharing of Information</h2>
            <p>We do not sell, rent, or trade your personal information. We may share your data with:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Service Providers:</strong> Payment gateways, shipping partners, and analytics providers who assist us in operating our business.</li>
              <li><strong>Legal Authorities:</strong> When required by law, regulation, or legal process.</li>
              <li><strong>Business Transfers:</strong> In the event of a merger, acquisition, or sale of assets.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">5. Data Security</h2>
            <p>
              We implement industry-standard security measures including SSL encryption, secure payment processing, and regular security audits to protect your personal information. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Access, correct, or delete your personal data</li>
              <li>Opt out of marketing communications</li>
              <li>Request a copy of the data we hold about you</li>
              <li>Withdraw consent for data processing</li>
            </ul>
            <p className="mt-2">
              To exercise any of these rights, please contact us at <strong>support@cactovea.com</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">7. Third-Party Links</h2>
            <p>
              Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of those sites. We encourage you to read their privacy policies before providing any personal information.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">8. Children&apos;s Privacy</h2>
            <p>
              Our services are not directed to individuals under the age of 18. We do not knowingly collect personal information from children. If we become aware of such collection, we will take steps to delete the information promptly.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">9. Changes to This Policy</h2>
            <p>
              We reserve the right to update this Privacy Policy at any time. Changes will be posted on this page with an updated &quot;Last updated&quot; date. Continued use of our website after any changes constitutes acceptance of the revised policy.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">10. Contact Us</h2>
            <p>If you have any questions or concerns about this Privacy Policy, please contact us:</p>
            <div className="bg-[#FAFAFA] rounded-xl p-4 mt-2 text-sm space-y-1">
              <p><strong>Cactovea</strong></p>
              <p>Email: support@cactovea.com</p>
              <p>Phone: +91 63752 81556 (Mon - Fri, 9:30 AM - 6:00 PM)</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
