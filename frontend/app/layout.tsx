import type { Metadata } from "next";
import { Suspense } from "react";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import ToastProvider from './components/generalComponents/ToastContainer'
import RouteStateReset from './components/generalComponents/RouteStateReset'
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
              <Suspense fallback={children}>
                <RouteStateReset>{children}</RouteStateReset>
              </Suspense>
            </ToastProvider>
          </body>
    </html>
  );
}
