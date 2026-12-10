import type { Metadata } from "next";
import type { ReactNode } from "react";
import SiteNav from "@/components/SiteNav";
import { EditModeProvider } from "@/components/EditMode";
import "./globals.css";

export const metadata: Metadata = {
  title: "Parts Drawer",
  description: "A library of the electronics modules I own, with photo and pixel-art views.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <script
          // set the theme before the first paint so there is no white flash
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("parts-drawer-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        <EditModeProvider>
          <SiteNav />
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-20 pt-10">{children}</main>
        </EditModeProvider>
      </body>
    </html>
  );
}
