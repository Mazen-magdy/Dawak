import type { Metadata } from "next";
import Nav from "../components/Navbar"
import "../globals.css";

export const metadata: Metadata = {
  title: "Dawak",
  description: "where you can find your medicine",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  
  
  return (
    <html
      lang="en"
      className={` h-full antialiased`}
    >

      <body className="min-h-full flex flex-col *:px-4 lg:*:px-32">
        <Nav />
        {children}</body>
    </html>
  );
}
