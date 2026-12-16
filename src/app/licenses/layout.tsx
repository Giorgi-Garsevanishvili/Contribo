import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contribo Licenses - by Qirvex™",
  icons: {
    icon: [
      { url: "/favicon/favicon.ico" },
      { url: "/favicon/icon1.png", type: "image/png" },
      { url: "/favicon/icon0.svg", type: "image/svg+xml" },
    ],
    apple: "/favicon/apple-icon.png",
  },
  manifest: "/favicon/manifest.json",
  description: "Open Source Licenses",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full w-full grow items-start justify-start transition-all duration-200 p-0 m-0">
      <div className="grow w-full flex flex-col justify-center items-center mb-22 md:mb-0 m-0 p-0">
        <main className="flex grow transition-all duration-200 justify-center items-center flex-col p-0 m-0 w-full min-h-full overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
