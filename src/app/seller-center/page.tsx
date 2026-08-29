import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function SellerCenterPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="bg-gradient-to-br from-green-700 to-teal-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-black mb-4">Sell on AGRIBAZZER</h1>
          <p className="text-white/80 text-lg mb-8">Reach thousands of farmers and agribusinesses across India</p>
          <Link href="/register" className="bg-white text-green-700 font-bold px-8 py-3 rounded-xl hover:bg-green-50 transition-all">
            Start Selling — It's Free
          </Link>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: "🚀", title: "Quick Setup", desc: "Create your store and list products in minutes. No technical knowledge required." },
            { icon: "📊", title: "Seller Dashboard", desc: "Track your sales, manage inventory, and respond to customer messages all in one place." },
            { icon: "🤖", title: "AI-Powered Tools", desc: "Use AI waste matching to find buyers for agricultural residues from your farm." },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link href="/sell" className="bg-green-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-green-700">
            Start Listing Now →
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
