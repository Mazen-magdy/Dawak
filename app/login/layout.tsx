
export default function RootLayout({ children }: LayoutProps<"/login">) {
  return(
    
        <body className="min-h-full flex flex-col ">
            {children}
        </body>
  )
}