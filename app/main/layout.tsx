import type { Metadata } from "next";
import Nav from "../components/Navbar"

export const metadata: Metadata = {
  title: "Dawak",
  description: "where you can find your medicine",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  
  
  return (
      <div className="*:px-4 lg:*:px-32">
        <Nav />
        {children}</div>
  );
}
