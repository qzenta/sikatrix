import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ArticleContent from "../components/blog/ArticleContent";
import { BLOG_CATEGORIES, getPostBySlug } from "../lib/blog";

const root = path.resolve(__dirname, "..");
const render = (content: string) => renderToStaticMarkup(createElement(ArticleContent, { content }));

describe("ArticleContent numbered lists and graphics", () => {
  it("renders a numbered block as an ordered list, in LF and CRLF files", () => {
    for (const eol of ["\n", "\r\n"]) {
      const html = render(["1. **First** step", "2. Second step"].join(eol));
      expect(html).toContain("<ol");
      expect(html.match(/<li/g)).toHaveLength(2);
      expect(html).toContain("First</strong> step");
      expect(html).not.toContain("1. ");
    }
  });

  it("leaves a paragraph that only mentions a number alone", () => {
    expect(render("1. January is a public holiday.")).toContain("<p");
  });

  it("renders a graphic at its own proportions, with alt text and caption", () => {
    const html = render("[graphic]/photos/blog/x.png|Alt words|Caption words|1200x900");
    expect(html).toContain('alt="Alt words"');
    expect(html).toContain('width="1200"');
    expect(html).toContain('height="900"');
    expect(html).toContain("Caption words");
    expect(html).not.toContain("object-cover");
  });
});

describe.each([
  "cipc-annual-returns-beneficial-ownership-guide",
  "collect-overdue-invoices-south-africa-small-business",
])("post %s", (slug) => {
  const post = getPostBySlug(slug)!;

  it("is live, in a filter category, with images and related posts that exist", () => {
    expect(post).not.toBeNull();
    expect(BLOG_CATEGORIES).toContain(post.category);
    const images = [post.featuredImage, ...[...post.content.matchAll(/^\[(?:img|graphic)\]([^|]+)/gm)].map((m) => m[1])];
    expect(images.length).toBeGreaterThan(1);
    for (const src of images) expect(fs.existsSync(path.join(root, "public", src))).toBe(true);
    for (const related of post.relatedPosts) expect(getPostBySlug(related)).not.toBeNull();
  });

  it("contains no em or en dash", () => {
    expect(fs.readFileSync(path.join(root, "content/posts", `${slug}.md`), "utf8")).not.toMatch(/[\u2013\u2014]/);
  });
});
