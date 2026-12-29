import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import NotFoundContent from "@/components/shared/NotFoundContent";

/** Addresses that match no page at all. These sit outside the site layout, so the header and footer are added here. */
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <NotFoundContent />
      </main>
      <Footer />
    </>
  );
}
