import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | Cactovea",
  description: "Terms and Conditions for Cactovea - Read the terms governing the use of our website and services.",
};

export default function TermsPage() {
  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto max-w-3xl px-4 py-12 md:py-16">
        <h1 className="text-3xl md:text-4xl font-serif font-medium text-[#1A1A1A] mb-2">Terms &amp; Conditions</h1>
        <p className="text-sm text-gray-400 mb-10">Last updated: February 2026</p>

        <div className="prose prose-sm max-w-none text-[#333] leading-relaxed space-y-8">
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">1. Introduction</h2>
            <p>
              Welcome to Cactovea. These Terms &amp; Conditions (&quot;Terms&quot;) govern your use of our website <strong>cactovea.com</strong> and the purchase of products from us. By accessing or using our website, you agree to be bound by these Terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">2. Eligibility</h2>
            <p>
              You must be at least 18 years of age to use our website and make purchases. By using our services, you represent and warrant that you meet this age requirement.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">3. Account</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
              <li>You agree to provide accurate and complete information during registration.</li>
              <li>You are responsible for all activities that occur under your account.</li>
              <li>We reserve the right to suspend or terminate accounts that violate these Terms.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">4. Products & Pricing</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>All product descriptions, images, and specifications are as accurate as possible but may vary slightly due to the handcrafted nature of our products.</li>
              <li>Prices are listed in Indian Rupees (INR) and are inclusive of all applicable taxes unless stated otherwise.</li>
              <li>We reserve the right to modify prices at any time without prior notice. Price changes will not affect orders that have already been confirmed.</li>
              <li>In case of a pricing error, we reserve the right to cancel the order and issue a full refund.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">5. Orders & Payment</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Placing an order constitutes an offer to purchase. We reserve the right to accept or reject any order.</li>
              <li>Payment must be made at the time of placing the order through our accepted payment methods.</li>
              <li>We accept major credit/debit cards, UPI, net banking, and other payment methods as displayed at checkout.</li>
              <li>All payments are processed securely through third-party payment gateways. We do not store your card details.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">6. Shipping & Delivery</h2>
            <p>
              Please refer to our <a href="/policies/shipping" className="text-[#5C7A65] hover:underline font-medium">Shipping &amp; Delivery Policy</a> for detailed information about shipping methods, timelines, and charges.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">7. Returns, Refunds & Cancellations</h2>
            <p>
              Please refer to our <a href="/policies/returns" className="text-[#5C7A65] hover:underline font-medium">Return / Refund / Cancellation Policy</a> for detailed information about returns, refunds, and order cancellations.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">8. Intellectual Property</h2>
            <p>
              All content on this website including text, graphics, logos, images, product designs, and software is the property of Cactovea and is protected by applicable intellectual property laws. You may not reproduce, distribute, modify, or create derivative works without our prior written consent.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">9. User Conduct</h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Use our website for any unlawful or unauthorized purpose</li>
              <li>Interfere with the operation or security of our website</li>
              <li>Attempt to gain unauthorized access to our systems or user accounts</li>
              <li>Submit false or misleading information</li>
              <li>Use automated tools to scrape or extract data from our website</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">10. Limitation of Liability</h2>
            <p>
              To the fullest extent permitted by law, Cactovea shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of your use of our website or products. Our total liability shall not exceed the amount paid by you for the specific product in question.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">11. Indemnification</h2>
            <p>
              You agree to indemnify and hold Cactovea harmless from any claims, damages, losses, or expenses arising out of your violation of these Terms or your use of our website.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">12. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising from these Terms shall be subject to the exclusive jurisdiction of the courts in Kota, Rajasthan, India.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">13. Changes to Terms</h2>
            <p>
              We reserve the right to update these Terms at any time. Changes will be posted on this page with an updated date. Continued use of our website after changes constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">14. Contact Us</h2>
            <p>If you have any questions about these Terms, please contact us:</p>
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
