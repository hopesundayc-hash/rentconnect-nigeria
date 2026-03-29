import React from "react";
import Link from "next/link";
import {
  Home,
  Search,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-secondary text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary text-white font-bold text-lg">
                R
              </div>
              <span className="text-xl font-bold">
                Rent<span className="text-primary-light">Connect</span>
              </span>
            </Link>
            <p className="text-sm text-gray-300 mb-4 leading-relaxed">
              Connecting tenants directly with verified landlords across
              Nigeria. No agents, no scams, no hidden fees.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-sm"
              >
                FB
              </a>
              <a
                href="#"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-sm"
              >
                TW
              </a>
              <a
                href="#"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-sm"
              >
                IG
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/"
                  className="text-sm text-gray-300 hover:text-white transition-colors flex items-center gap-2"
                >
                  <Home className="h-3.5 w-3.5" /> Home
                </Link>
              </li>
              <li>
                <Link
                  href="/properties"
                  className="text-sm text-gray-300 hover:text-white transition-colors flex items-center gap-2"
                >
                  <Search className="h-3.5 w-3.5" /> Browse Properties
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-sm text-gray-300 hover:text-white transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-gray-300 hover:text-white transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">For Users</h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/register"
                  className="text-sm text-gray-300 hover:text-white transition-colors"
                >
                  Register as Tenant
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-sm text-gray-300 hover:text-white transition-colors"
                >
                  Register as Landlord
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-sm text-gray-300 hover:text-white transition-colors"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-sm text-gray-300 hover:text-white transition-colors"
                >
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-gray-300">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                Lagos, Nigeria
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-300">
                <Mail className="h-4 w-4 shrink-0" />
                hello@rentconnect.ng
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-300">
                <Phone className="h-4 w-4 shrink-0" />
                +234 800 000 0000
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-400">
              &copy; {new Date().getFullYear()} RentConnect Nigeria. All rights
              reserved.
            </p>
            <div className="flex gap-6">
              <a
                href="#"
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
