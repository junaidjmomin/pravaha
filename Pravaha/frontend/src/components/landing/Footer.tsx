"use client";

import Link from "next/link";
import { PravahaLogo } from "@/components/PravahaLogo";
import { LuTwitter, LuLinkedin, LuGithub } from "react-icons/lu";

const LINKS = {
  product: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "/pricing" },
    { label: "Changelog", href: "#" },
    { label: "Roadmap", href: "#" },
  ],
  company: [
    { label: "About", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Contact", href: "#" },
  ],
  resources: [
    { label: "Documentation", href: "#" },
    { label: "API", href: "#" },
    { label: "Guides", href: "#" },
    { label: "Support", href: "#" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t-2 border-nb-border bg-nb-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/">
              <PravahaLogo size="md" showText />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-nb-fg-muted">
              AI-powered sales platform with role-based assistants, real-time coaching, and pipeline analytics.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-nb-border bg-nb-bg text-nb-fg transition-all hover:shadow-nb-sm"
              >
                <LuTwitter size={18} />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-nb-border bg-nb-bg text-nb-fg transition-all hover:shadow-nb-sm"
              >
                <LuLinkedin size={18} />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-nb-border bg-nb-bg text-nb-fg transition-all hover:shadow-nb-sm"
              >
                <LuGithub size={18} />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="mb-4 text-sm font-bold text-nb-fg">Product</h4>
            <ul className="space-y-3">
              {LINKS.product.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-nb-fg-muted transition-colors hover:text-nb-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold text-nb-fg">Company</h4>
            <ul className="space-y-3">
              {LINKS.company.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-nb-fg-muted transition-colors hover:text-nb-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold text-nb-fg">Resources</h4>
            <ul className="space-y-3">
              {LINKS.resources.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-nb-fg-muted transition-colors hover:text-nb-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t-2 border-nb-border pt-8 md:flex-row">
          <p className="text-xs text-nb-fg-muted">
            2024 Pravaha. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="#" className="text-xs text-nb-fg-muted hover:text-nb-fg">
              Privacy Policy
            </Link>
            <Link href="#" className="text-xs text-nb-fg-muted hover:text-nb-fg">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
