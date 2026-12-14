import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Staff workspace",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
