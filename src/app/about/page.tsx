import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">🌾</div>
          <h1 className="text-4xl font-black mb-2">
            <span className="text-green-700">AGRI</span><span className="text-amber-600">BAZZER</span>
          </h1>
          <p className="text-xl text-gray-600">India's Agriculture Super Marketplace</p>
          <p className="text-green-700 font-bold mt-2">BUY • SELL • REUSE • GROW</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed">
              AGRIBAZZER is India's agriculture super marketplace, connecting farmers, sellers, 
              service providers, and agribusinesses on a single powerful platform. We believe 
              every farmer deserves access to the best products, fair prices, and circular economy opportunities.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">What We Offer</h2>
            <ul className="space-y-2 text-gray-600 text-sm">
              {[
                "🌱 Buy & sell agricultural products",
                "🌾 Fresh farm produce marketplace",
                "♻️ Agricultural waste marketplace",
                "🛠️ Farm services directory",
                "🚜 Equipment rental platform",
                "🤖 AI-powered waste matching",
                "📍 Location-based discovery",
                "💬 Buyer-seller messaging",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-center">
          <Link href="/shop" className="bg-green-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-green-700 mr-3">
            Start Shopping
          </Link>
          <Link href="/sell" className="bg-amber-500 text-white font-bold px-8 py-3 rounded-xl hover:bg-amber-600">
            Start Selling
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
