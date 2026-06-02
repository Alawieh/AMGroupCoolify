import "../css/euclid-circular-a-font.css";
import "../css/style.css";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "snapGo tech Admin",
  description: "Admin panel for managing snapGo tech website content",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body>{children}</body>
    </html>
  );
}
