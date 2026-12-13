import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Workspace",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

// B1 placeholder: staff-only shell. The Cloudflare Access check is enforced in middleware.ts.
// No Notion data is read in this PR.
export default function WorkspacePage() {
  return (
    <main className="container-page py-16">
      <h1 className="text-2xl font-bold">Staff workspace</h1>
      <p className="mt-3 text-neutral-600">Access verified. Workspace features are not enabled yet.</p>
    </main>
  );
}
