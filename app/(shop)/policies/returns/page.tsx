import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return / Refund / Cancellation Policy | Cactovea",
  description: "Cactovea Return, Refund, and Cancellation Policy - Know your rights for hassle-free returns and refunds.",
};

export default function ReturnPolicyPage() {
  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto max-w-3xl px-4 py-12 md:py-16">
        <h1 className="text-3xl md:text-4xl font-serif font-medium text-[#1A1A1A] mb-2">Return / Refund / Cancellation Policy</h1>
        <p className="text-sm text-gray-400 mb-10">Last updated: February 2026</p>

        <div className="prose prose-sm max-w-none text-[#333] leading-relaxed space-y-8">
          <section>
            <p>
              At Cactovea, we take pride in the quality of our handcrafted cactus leather products. If you are not completely satisfied with your purchase, we are here to help.
            </p>
          </section>

          {/* Returns */}
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">1. Returns</h2>

            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">Eligibility</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Items can be returned within <strong>7 days</strong> of delivery.</li>
              <li>The product must be unused, unworn, and in its original packaging with all tags attached.</li>
              <li>Items that are damaged, altered, or show signs of use will not be accepted for return.</li>
            </ul>

            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">Non-Returnable Items</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Personalized or custom-made products</li>
              <li>Gift cards</li>
              <li>Products marked as &quot;Final Sale&quot; or &quot;Non-Returnable&quot;</li>
              <li>Items purchased during special promotional events (unless defective)</li>
            </ul>

            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">How to Initiate a Return</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Log in to your account and go to <strong>My Orders</strong>.</li>
              <li>Select the order and click <strong>&quot;Request Return&quot;</strong>.</li>
              <li>Choose the reason for return and submit your request.</li>
              <li>Our team will review your request and send a confirmation email within 24-48 hours.</li>
              <li>Once approved, a pickup will be scheduled at your address.</li>
            </ol>
            <p className="mt-2">
              Alternatively, you can email us at <strong>support@cactovea.com</strong> with your order number and reason for return.
            </p>
          </section>

          {/* Refunds */}
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">2. Refunds</h2>

            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">Processing Time</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Once we receive and inspect the returned product, we will notify you of the approval or rejection of your refund.</li>
              <li>Approved refunds will be processed within <strong>5-7 business days</strong>.</li>
              <li>Refund will be credited to the original payment method.</li>
            </ul>

            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">Refund Amounts</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Full refund:</strong> For defective or damaged products, wrong item delivered, or quality issues.</li>
              <li><strong>Product amount only:</strong> For change-of-mind returns. Original shipping charges (if any) are non-refundable.</li>
              <li>If a coupon or discount was applied, the refund will be adjusted accordingly.</li>
            </ul>

            <div className="bg-[#F8FAF8] border border-[#E8F0EA] rounded-xl p-4 mt-3">
              <p className="text-sm text-[#5C7A65] font-medium">
                Note: Bank processing times may vary. It may take an additional 5-10 business days for the refund to reflect in your account depending on your bank or payment provider.
              </p>
            </div>
          </section>

          {/* Exchanges */}
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">3. Exchanges</h2>
            <p>
              We currently offer exchanges for a different color or variant of the same product, subject to availability. To request an exchange:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Contact us at <strong>support@cactovea.com</strong> within 7 days of delivery.</li>
              <li>The original product must be unused and in its original packaging.</li>
              <li>If the replacement product has a price difference, you will be charged or refunded the difference.</li>
            </ul>
          </section>

          {/* Cancellations */}
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">4. Order Cancellation</h2>

            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">By Customer</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Orders can be cancelled within <strong>12 hours</strong> of placing the order, provided the order has not been shipped.</li>
              <li>To cancel, go to <strong>My Orders</strong> in your account or email us at <strong>support@cactovea.com</strong>.</li>
              <li>Full refund will be processed for successfully cancelled orders within 5-7 business days.</li>
            </ul>

            <h3 className="text-sm font-semibold text-[#1A1A1A] mt-4 mb-2">By Cactovea</h3>
            <p>We reserve the right to cancel orders in the following cases:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Product is out of stock or discontinued</li>
              <li>Pricing or product information error</li>
              <li>Suspected fraudulent transaction</li>
              <li>Inability to deliver to the provided address</li>
            </ul>
            <p className="mt-2">In case of cancellation by us, a full refund will be issued automatically.</p>
          </section>

          {/* Damaged / Defective */}
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">5. Damaged or Defective Products</h2>
            <p>If you receive a damaged or defective product:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Contact us within <strong>48 hours</strong> of delivery with photographs of the damaged item and packaging.</li>
              <li>Email the details to <strong>support@cactovea.com</strong> with your order number.</li>
              <li>We will arrange a free pickup and provide a full refund or replacement at your choice.</li>
            </ul>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-3">6. Contact Us</h2>
            <p>For any return, refund, or cancellation queries:</p>
            <div className="bg-[#FAFAFA] rounded-xl p-4 mt-2 text-sm space-y-1">
              <p><strong>Cactovea</strong></p>
              <p>Email: support@cactovea.com</p>
              <p>Phone: +91 63752 81556</p>
              <p>Phone: Mon - Fri, 9:30 AM - 6:00 PM IST</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
