import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import ToastProvider from './components/generalComponents/ToastContainer'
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
            <ToastProvider>
              {children}
            </ToastProvider>
          </body>
    </html>
  );
}
