import "../app/styles/globals.css";
import { Orbitron } from "next/font/google";
import { Metadata } from "next";
import { Providers } from "@/(components)/providers/Providers";
import AuthProvider from "@/(components)/providers/authProvider";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Contribo - by Qirvex™",
  icons: {
    icon: [
      { url: "/favicon/favicon.ico" },
      { url: "/favicon/icon1.png", type: "image/png" },
      { url: "/favicon/icon0.svg", type: "image/svg+xml" },
    ],
    apple: "/favicon/apple-icon.png",
  },
  manifest: "/favicon/manifest.json",
  description: "Volunteer Engagement Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${orbitron.variable}`}>
      <body className="flex layout-body flex-col w-full min-h-screen">
        <AuthProvider>
          <Providers>
            <main className="flex grow transition-all duration-200 justify-center items-center flex-col p-0 m-0 w-full min-h-full overflow-auto">
              {children}
            </main>
          </Providers>
        </AuthProvider>
      </body>
    </html>
  );
}
