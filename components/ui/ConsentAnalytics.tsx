"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";

// Loads Google Analytics and Microsoft Clarity only after the visitor accepts
// cookies in the banner. Until then, and after a decline, neither script loads.
export const CONSENT_KEY = "cookie_consent";
export const CONSENT_EVENT = "cookie-consent-change";

const CLARITY_ID = "x5u2bwm452";

export default function ConsentAnalytics({ gaId }: { gaId?: string }) {
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const read = () => setAccepted(localStorage.getItem(CONSENT_KEY) === "accepted");
    read();
    window.addEventListener(CONSENT_EVENT, read);
    return () => window.removeEventListener(CONSENT_EVENT, read);
  }, []);

  if (!accepted) return null;

  return (
    <>
      <Script
        id="clarity-script"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window,document,"clarity","script","${CLARITY_ID}");`,
        }}
      />
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </>
  );
}
