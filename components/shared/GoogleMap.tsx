import { MapPin } from "lucide-react";

interface GoogleMapProps {
  query: string;
  zoom?: number;
  height?: string;
  className?: string;
  title?: string;
}

export default function GoogleMap({
  query,
  zoom = 15,
  height = "h-52",
  className = "",
  title = "Google Maps",
}: GoogleMapProps) {
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className={`relative rounded-xl overflow-hidden border border-neutral-200 bg-brand-50 ${height} ${className}`}>
      {/* Sits behind the map: what a visitor sees while it loads, or if it can't */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <MapPin size={24} className="mb-2 text-brand" aria-hidden="true" />
        <p className="mb-1 text-sm font-medium text-neutral-900">{query}</p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-brand underline underline-offset-2"
        >
          Open in Google Maps
        </a>
      </div>
      <iframe
        src={src}
        className="relative"
        width="100%"
        height="100%"
        style={{ border: 0 }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title={title}
        aria-label={title}
      />
    </div>
  );
}
