import type { Metadata, Viewport } from "next";
import { Fredoka } from "next/font/google";
import "./globals.css";
import "../styles/home.css";
import "../styles/registratie.css";
import "../styles/verhaal.css";
import "../styles/route.css";
import "../styles/finale.css";
import "../styles/certificaat.css";
import "../styles/admin.css";
import "../styles/opdracht.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Het mysterie van het Gouden Ei | Huysmanhoeve",
  description:
    "Een speurtocht voor kinderen van 6 tot 10 jaar. Help Kiki de kip haar gouden ei terug te vinden!",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f1e6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nl" className={fredoka.variable}>
      <body>{children}</body>
    </html>
  );
}
