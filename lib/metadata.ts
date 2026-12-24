import type { Metadata } from "next";
import { SITE } from "./site";

export const ORG_ID = `${SITE.url}/#organization`;
export const WEBSITE_ID = `${SITE.url}/#website`;
export const PERSON_ID = `${SITE.url}/#daniel-amoah`;

/** Share image for pages whose own openGraph block would otherwise drop the site default. */
export const DEFAULT_OG_IMAGE = {
  url: `${SITE.url}/og-default.png`,
  width: 1200,
  height: 630,
  alt: SITE.name,
};

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE.name,
    url: SITE.url,
    publisher: { "@id": ORG_ID },
  };
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/logo.png`,
    telephone: SITE.phone,
    email: SITE.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.province,
      postalCode: SITE.address.postalCode,
      addressCountry: "ZA",
    },
    sameAs: [
      SITE.social.facebook,
      SITE.social.linkedin,
      SITE.social.twitter,
      SITE.social.youtube,
    ],
    foundingDate: "2017",
  };
}

export function buildPersonSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Daniel Amoah",
    jobTitle: "Founder & Professional Accountant (SA)",
    worksFor: { "@id": ORG_ID },
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.province,
      addressCountry: "ZA",
    },
    hasCredential: [
      { "@type": "EducationalOccupationalCredential", credentialCategory: "SAIPA Professional Accountant (SA)" },
      { "@type": "EducationalOccupationalCredential", credentialCategory: "SARS Registered Tax Practitioner" },
    ],
    url: `${SITE.url}/about`,
    image: `${SITE.url}/about/daniel-amoah.jpg`,
  };
}

export function buildMetadata({
  title,
  description,
  path = "",
  noIndex = false,
}: {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
}): Metadata {
  const url = `${SITE.url}${path}`;
  return {
    title: { absolute: `${title} | ${SITE.name}` },
    description,
    metadataBase: new URL(SITE.url),
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${SITE.name}`,
      description,
      url,
      siteName: SITE.name,
      locale: "en_ZA",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE.name}`,
      description,
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export function buildLocalBusinessSchema(locationName?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AccountingService",
    "@id": ORG_ID,
    name: SITE.name,
    description: SITE.description,
    url: SITE.url,
    telephone: SITE.phone,
    email: SITE.email,
    logo: `${SITE.url}/logo.png`,
    foundingDate: "2017",
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      addressLocality: locationName ?? SITE.address.city,
      addressRegion: SITE.address.province,
      postalCode: SITE.address.postalCode,
      addressCountry: "ZA",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "17:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday"],
        opens: "08:00",
        closes: "13:00",
      },
    ],
    hasCredential: [
      { "@type": "EducationalOccupationalCredential", credentialCategory: "SAIPA Professional Accountant (SA)" },
      { "@type": "EducationalOccupationalCredential", credentialCategory: "SARS Registered Tax Practitioner" },
    ],
    areaServed: [
      { "@type": "City", name: "Alberton", containedInPlace: { "@type": "State", name: "Gauteng" } },
      { "@type": "City", name: "Johannesburg", containedInPlace: { "@type": "State", name: "Gauteng" } },
      { "@type": "City", name: "Sandton", containedInPlace: { "@type": "State", name: "Gauteng" } },
      { "@type": "City", name: "Randburg", containedInPlace: { "@type": "State", name: "Gauteng" } },
      { "@type": "City", name: "Vereeniging", containedInPlace: { "@type": "State", name: "Gauteng" } },
      { "@type": "City", name: "Germiston", containedInPlace: { "@type": "State", name: "Gauteng" } },
      { "@type": "City", name: "Boksburg", containedInPlace: { "@type": "State", name: "Gauteng" } },
      { "@type": "City", name: "Midrand", containedInPlace: { "@type": "State", name: "Gauteng" } },
    ],
    geo: {
      "@type": "GeoCoordinates",
      latitude: -26.3138525,
      longitude: 28.0959574,
    },
    hasMap: "https://maps.google.com/?q=42+Hennie+Alberts+Street,+Brackenhurst,+Alberton,+1448",
    currenciesAccepted: "ZAR",
    paymentAccepted: "EFT",
    image: `${SITE.url}/logo.png`,
    sameAs: [
      SITE.social.facebook,
      SITE.social.linkedin,
      SITE.social.twitter,
      SITE.social.youtube,
    ],
  };
}

export function buildServiceSchema({
  name,
  description,
  url,
}: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url,
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "State", name: "Gauteng", containedInPlace: { "@type": "Country", name: "South Africa" } },
    serviceType: "Accounting",
  };
}

export function buildBreadcrumbSchema(crumbs: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  };
}

export function buildFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
