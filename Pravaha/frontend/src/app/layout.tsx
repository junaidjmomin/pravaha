import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pravaha — AI Sales Platform",
  description: "Close more deals with AI-powered sales automation, coaching and proposals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = (
    <html lang="en">
      <body className={inter.className} style={{ backgroundColor: "#FAFAF5", color: "#1A1A1A" }}>
        {children}
        <Toaster
          gutter={8}
          reverseOrder={true}
          toastOptions={{
            style: {
              background: "#FFFFFF",
              color: "#1A1A1A",
              border: "2px solid #1A1A1A",
              boxShadow: "4px 4px 0px #1A1A1A",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.875rem",
              marginBottom: "24px",
              marginRight: "24px",
            },
            success: { iconTheme: { primary: "#22C55E", secondary: "#FFFFFF" } },
            error: { iconTheme: { primary: "#EF4444", secondary: "#FFFFFF" } },
            loading: { iconTheme: { primary: "#6366F1", secondary: "#FFFFFF" } },
          }}
        />
      </body>
    </html>
  );

  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
        {content}
      </ClerkProvider>
    );
  }

  return content;
}
