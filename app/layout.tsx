import type { ReactNode } from "react";

export const metadata = {
  title: "Healf Product Search",
  description: "Server-side product search",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
