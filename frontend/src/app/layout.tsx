import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/context/auth-context";
import { UsersProvider } from "@/context/users-context";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "TaskFlow — Team task board",
  description:
    "Create projects, assign tasks, and track status changes with your team.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="h-full min-h-full font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <UsersProvider>
              {children}
              <Toaster position="top-right" richColors closeButton />
            </UsersProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
