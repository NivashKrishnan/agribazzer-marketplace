import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function HelpPage() {
  const faqs = [
    { q: "How do I create an account?", a: "Click 'Register' on the top right. Choose your account type (Customer, Seller, or Service Provider) and fill in your details." },
    { q: "How do I list a product?", a: "Go to 'Sell' in the navigation. Choose your listing type, fill in the details, and publish. Your listing will be live immediately." },
    { q: "How does the AI Waste Matching work?", a: "Our AI analyzes your waste material type, quantity, and location to find nearby buyers and uses. Results are suggestions based on material characteristics — always verify with actual buyers." },
    { q: "What payment methods are accepted?", a: "We support UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery for eligible orders." },
    { q: "How do I track my order?", a: "Go to 'My Orders' from your profile. Click on any order to see real-time tracking status." },
    { q: "Can I sell agricultural waste?", a: "Yes! Go to Sell → Sell Agricultural Waste. List your waste material with details and our AI will help find potential buyers." },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Help Center</h1>
        <p className="text-gray-500 mb-8">Frequently asked questions about AGRIBAZZER</p>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-bold text-gray-900 mb-2">{faq.q}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
