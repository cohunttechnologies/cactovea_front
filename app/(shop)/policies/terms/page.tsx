import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | Cactovea",
  description: "Terms and Conditions governing the use of Cactovea's website and services.",
  alternates: { canonical: "/policies/terms" },
};

export default function TermsPage() {
  return (
    <article className="prose prose-sm max-w-none text-[#333] leading-relaxed">

      <h1 className="text-2xl md:text-3xl font-serif font-semibold text-[#1A1A1A] mb-1 not-prose">Terms &amp; Conditions</h1>
      <p className="text-xs text-gray-400 mb-8 not-prose">Last updated: February 2026</p>

      <p className="not-prose text-sm text-gray-500 mb-8 leading-relaxed">
        Please read these Terms &amp; Conditions carefully before using <strong className="text-[#1A1A1A]">cactovea.com</strong>. By accessing our website or placing an order, you agree to be bound by these terms. These Terms constitute a legally binding agreement between you and <strong className="text-[#1A1A1A]">CACTOVEA VEGANLEATHER PRIVATE LIMITED</strong>.
      </p>

      <div className="space-y-8 not-prose">

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">1. Eligibility</h2>
          <p className="text-sm text-gray-600">
            You must be at least 18 years of age and capable of entering into a legally binding contract under the Indian Contract Act, 1872 to use our website. By using our services, you represent that you meet this requirement.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">2. Account</h2>
          <ul className="space-y-1.5 text-sm text-gray-600 list-disc pl-5">
            <li>You are responsible for maintaining the confidentiality of your account login credentials.</li>
            <li>You agree to provide accurate, current, and complete information during registration and to keep it updated.</li>
            <li>You are responsible for all activities that occur under your account.</li>
            <li>Notify us immediately at <a href="mailto:support@cactovea.com" className="text-[#5C7A65] hover:underline">support@cactovea.com</a> if you suspect unauthorized access to your account.</li>
            <li>We reserve the right to suspend or terminate accounts that violate these Terms or engage in fraudulent activity.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">3. Products &amp; Pricing</h2>
          <ul className="space-y-1.5 text-sm text-gray-600 list-disc pl-5">
            <li>All product descriptions, images, and specifications are provided in good faith and are as accurate as possible. Minor variations may occur due to the handcrafted nature of our cactus leather products.</li>
            <li>Prices are listed in Indian Rupees (INR) and are inclusive of applicable GST unless stated otherwise.</li>
            <li>We reserve the right to modify product prices at any time without prior notice. Price changes will not affect orders that have already been confirmed.</li>
            <li>In the event of a pricing error, we reserve the right to cancel the affected order and issue a full refund.</li>
            <li>Product availability is subject to stock. We do not guarantee the availability of any product.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">4. Orders &amp; Payment</h2>
          <ul className="space-y-1.5 text-sm text-gray-600 list-disc pl-5">
            <li>Placing an order constitutes an offer to purchase. We reserve the right to accept or reject any order, including in cases of suspected fraud, incorrect pricing, or unavailability.</li>
            <li>An order is considered confirmed only after you receive an order confirmation email from us.</li>
            <li>We accept payments via UPI, credit/debit cards, net banking, and other methods displayed at checkout, processed securely through PhonePe and other authorized payment gateways.</li>
            <li>We do not store any card or bank account details on our servers.</li>
            <li>For Cash on Delivery (COD) orders, payment is collected at the time of delivery.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">5. Shipping &amp; Delivery</h2>
          <p className="text-sm text-gray-600">
            Please refer to our{" "}
            <a href="/policies/shipping" className="text-[#5C7A65] font-medium hover:underline">Shipping &amp; Delivery Policy</a>{" "}
            for complete information on shipping timelines, charges, and carrier partners.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">6. Returns, Refunds &amp; Cancellations</h2>
          <p className="text-sm text-gray-600">
            Please refer to our{" "}
            <a href="/policies/returns" className="text-[#5C7A65] font-medium hover:underline">Return / Refund / Cancellation Policy</a>{" "}
            for complete information on how to initiate returns, timelines for refunds, and conditions for cancellation.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">7. Intellectual Property</h2>
          <p className="text-sm text-gray-600">
            All content on this website — including but not limited to text, graphics, logos, images, product designs, photographs, and software — is the exclusive property of CACTOVEA VEGANLEATHER PRIVATE LIMITED and is protected under applicable Indian and international intellectual property laws. You may not reproduce, distribute, modify, publicly display, or create derivative works from any content on this website without our prior written consent.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">8. User Conduct</h2>
          <p className="text-sm text-gray-600 mb-2">By using our website, you agree not to:</p>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-5">
            <li>Use our website for any unlawful or unauthorized purpose</li>
            <li>Interfere with or disrupt the security or functionality of our website</li>
            <li>Attempt to gain unauthorized access to our systems, servers, or user accounts</li>
            <li>Submit false, misleading, or fraudulent information</li>
            <li>Use automated bots, scrapers, or tools to extract data from our website</li>
            <li>Post or transmit any defamatory, offensive, or harmful content</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">9. Disclaimers</h2>
          <ul className="space-y-1.5 text-sm text-gray-600 list-disc pl-5">
            <li>Our website and products are provided &ldquo;as is&rdquo; without warranties of any kind, express or implied.</li>
            <li>We do not guarantee uninterrupted, error-free access to our website.</li>
            <li>Product images are for illustrative purposes. Actual product colors may vary slightly due to monitor display settings and the handcrafted nature of our materials.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">10. Limitation of Liability</h2>
          <p className="text-sm text-gray-600">
            To the maximum extent permitted by applicable law, CACTOVEA VEGANLEATHER PRIVATE LIMITED shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our website or products. Our total liability in any matter relating to these Terms shall not exceed the amount paid by you for the specific product in dispute.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">11. Indemnification</h2>
          <p className="text-sm text-gray-600">
            You agree to indemnify, defend, and hold harmless CACTOVEA VEGANLEATHER PRIVATE LIMITED, its directors, employees, and agents from and against any claims, damages, losses, liabilities, and expenses (including legal fees) arising out of your violation of these Terms or your use of our website.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">12. Governing Law &amp; Dispute Resolution</h2>
          <p className="text-sm text-gray-600">
            These Terms shall be governed by and construed in accordance with the laws of India, including the Consumer Protection Act, 2019 and the Information Technology Act, 2000. Any disputes arising out of or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts in <strong>Kota, Rajasthan, India</strong>. We encourage you to contact us first at <a href="mailto:support@cactovea.com" className="text-[#5C7A65] hover:underline">support@cactovea.com</a> to resolve any grievance amicably.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">13. Grievance Officer</h2>
          <p className="text-sm text-gray-600 mb-3">
            In accordance with the Information Technology Act, 2000 and the Consumer Protection (E-Commerce) Rules, 2020, the name and contact details of our Grievance Officer are:
          </p>
          <div className="bg-[#F8FAF8] border border-[#E8F0EA] rounded-xl p-4 text-sm space-y-1">
            <p className="font-semibold text-[#1A1A1A]">Grievance Officer</p>
            <p className="text-gray-600">CACTOVEA VEGANLEATHER PRIVATE LIMITED</p>
            <p className="text-gray-600">Email: <a href="mailto:support@cactovea.com" className="text-[#5C7A65] hover:underline">support@cactovea.com</a></p>
            <p className="text-gray-600">Phone: +91 63752 81556</p>
            <p className="text-gray-500 text-xs">Mon – Fri, 9:30 AM – 6:00 PM IST</p>
            <p className="text-gray-500 text-xs mt-1">Grievances will be acknowledged within 48 hours and resolved within 30 days.</p>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1A1A1A] mb-3 pb-2 border-b border-gray-100">14. Changes to Terms</h2>
          <p className="text-sm text-gray-600">
            We reserve the right to update or modify these Terms at any time. Changes will be posted on this page with a revised date. Continued use of our website after any changes constitutes your acceptance of the revised Terms. We encourage you to review this page periodically.
          </p>
        </section>

      </div>
    </article>
  );
}
