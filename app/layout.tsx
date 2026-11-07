import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dawak",
  description: "where you can find your medicine",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  
  
  return (
    <html
      lang="ar"
      className={` h-full antialiased`}
    >

      <body className="min-h-full flex flex-col ">
          {children}
        </body>
    </html>
  );
}
