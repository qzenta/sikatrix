import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { PostMeta } from "@/lib/blog";

/** Article cards with their picture, across the full width of the page. */
export default function GuideCards({ posts }: { posts: PostMeta[] }) {
  return (
    <div className={`grid gap-6 sm:grid-cols-2 ${posts.length > 2 ? "lg:grid-cols-3" : ""}`}>
      {posts.map((post) => (
        <Link key={post.slug} href={`/resources/${encodeURIComponent(post.slug)}`} className="card group flex flex-col overflow-hidden">
          {post.featuredImage && (
            <div className="relative h-40 bg-brand-50">
              <Image
                src={post.featuredImage}
                alt={post.featuredImageAlt || ""}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>
          )}
          <div className="flex flex-1 flex-col p-5">
            <span className="mb-1 block text-2xs font-semibold uppercase tracking-widest text-accent-ink">{post.category}</span>
            <h3 className="mb-3 text-base font-semibold leading-snug text-neutral-900 transition-colors group-hover:text-brand">
              {post.title}
            </h3>
            <span className="mt-auto flex items-center justify-between text-sm font-medium text-brand">
              <span className="inline-flex items-center gap-1">
                Read guide <ArrowRight size={13} aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 text-2xs font-normal text-neutral-600">
                <Clock size={11} aria-hidden="true" /> {post.readTime}
              </span>
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
