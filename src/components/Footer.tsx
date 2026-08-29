import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">🌾</span>
              <div>
                <span className="font-black text-2xl text-green-400 tracking-tight">AGRI</span>
                <span className="font-black text-2xl text-amber-400 tracking-tight">BAZZER</span>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              India's agriculture super marketplace. Buy, sell, reuse and grow with 
              the power of community and AI-powered insights.
            </p>
            <p className="text-green-400 font-semibold text-sm mb-6">
              BUY • SELL • REUSE • GROW
            </p>
            <div className="flex gap-3">
              {["📘", "🐦", "📸", "▶️"].map((icon, i) => (
                <button
                  key={i}
                  className="w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-green-700 transition-colors text-lg"
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Marketplace</h3>
            <ul className="space-y-2">
              {[
                { label: "Shop Products", href: "/shop" },
                { label: "Fresh Produce", href: "/produce" },
                { label: "Agri Waste", href: "/waste" },
                { label: "Services", href: "/services" },
                { label: "Equipment Rental", href: "/equipment" },
                { label: "Nearby Sellers", href: "/nearby" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-green-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Sellers */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Sellers</h3>
            <ul className="space-y-2">
              {[
                { label: "Start Selling", href: "/sell" },
                { label: "Seller Center", href: "/seller-center" },
                { label: "Seller Dashboard", href: "/seller/dashboard" },
                { label: "List a Service", href: "/sell?type=service" },
                { label: "Rent Equipment", href: "/sell?type=equipment" },
                { label: "AI Assistant", href: "/ai-assistant" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-green-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Help & Legal</h3>
            <ul className="space-y-2">
              {[
                { label: "Help Center", href: "/help" },
                { label: "About AGRIBAZZER", href: "/about" },
                { label: "Contact Us", href: "/contact" },
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms of Service", href: "/terms" },
                { label: "Return Policy", href: "/returns" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-green-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              © 2024 AGRIBAZZER. All rights reserved. Made with 🌱 for Indian farmers.
            </p>
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-500">Secure Payments</span>
              <div className="flex gap-2">
                {["UPI", "VISA", "CARD", "COD"].map((method) => (
                  <span
                    key={method}
                    className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded font-mono"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
