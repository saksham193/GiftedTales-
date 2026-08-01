import type { Metadata } from "next";
import {
	Cormorant_Garamond,
	Geist_Mono,
	Manrope,
} from "next/font/google";

import { siteConfig } from "@/lib/config/site";

import "./globals.css";

const manrope = Manrope({
	variable: "--font-manrope",
	subsets: ["latin"],
	display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
	variable: "--font-cormorant",
	subsets: ["latin"],
	weight: ["400", "500", "600", "700"],
	display: "swap",
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: {
		default: siteConfig.name,
		template: `%s | ${siteConfig.name}`,
	},
	description: siteConfig.description,
	openGraph: {
		title: siteConfig.name,
		description: siteConfig.description,
		siteName: siteConfig.name,
		type: "website",
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<head>
				<link rel="icon" href="/favicon.svg" type="image/svg+xml"></link>
			</head>
			<body
				className={`${manrope.variable} ${cormorantGaramond.variable} ${geistMono.variable} antialiased`}
			>
				{children}
			</body>
		</html>
	);
}
