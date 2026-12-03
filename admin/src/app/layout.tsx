import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Vicson Pharmacy · Analytics", description: "Website activity and customer enquiries for Vicson Pharmacy." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
