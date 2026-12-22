"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Calendar, Clock, TrendingUp, Tag, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { getPublishedBlogs, getFeaturedBlogs, type BlogPost } from "@/lib/publicApi";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "ALL",
  "SCHOOL_NEWS",
  "EDUCATION",
  "ACHIEVEMENTS",
  "TIPS_ADVICE",
  "ANNOUNCEMENTS",
  "EVENTS_HIGHLIGHTS",
  "ACADEMICS",
  "PARENTING",
];

export default function BlogPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [featured, setFeatured] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    Promise.all([getPublishedBlogs(0, 50), getFeaturedBlogs()])
      .then(([all, feat]) => {
        setBlogs(all);
        setFeatured(feat);
        setLoading(false);
      })
      .catch(async () => {
        // Fallback to mock data
        console.warn("API not available, using mock blog data");
        const { getMockPublishedBlogs, getMockFeaturedBlogs } = await import("@/lib/mockBlogData");
        const mockAll = getMockPublishedBlogs(0, 50);
        const mockFeat = getMockFeaturedBlogs();
        setBlogs(mockAll.content as any[]);
        setFeatured(mockFeat as any[]);
        setLoading(false);
      });
  }, [mounted]);

  const filtered = blogs.filter((b) => {
    const matchSearch = !search || b.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "ALL" || b.category === category;
    return matchSearch && matchCategory;
  });

  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <main className="min-h-screen bg-brand-black">
      {/* Header */}
      <section className="relative border-b border-brand-crimson/20 bg-gradient-to-b from-brand-maroon/20 to-transparent py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-crimson/30 bg-brand-crimson/10 px-4 py-2">
            <TrendingUp size={14} className="text-brand-gold" />
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              School Blog
            </span>
          </div>
          <h1 className="font-display text-4xl font-black text-white md:text-5xl">
            Latest News & Articles
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-brand-slate">
            Stay updated with school news, educational insights, achievements, and announcements.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 size={28} className="animate-spin text-brand-crimson" />
          </div>
        ) : (
          <>
            {/* Featured Posts */}
            {featured.length > 0 && (
              <div className="mb-10">
                <h2 className="mb-4 font-display text-lg font-bold text-white">
                  <span className="text-brand-gold">★</span> Featured Articles
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {featured.slice(0, 3).map((post) => (
                    <Link
                      key={post.id}
                      href={`/blog/${post.slug}`}
                      className="group overflow-hidden rounded-3xl border border-brand-crimson/20 bg-brand-crimson/5 transition-all hover:border-brand-crimson/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-crimson/10"
                    >
                      {post.coverImage && (
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                          <div className="absolute right-3 top-3 rounded-full bg-brand-gold px-3 py-1 text-[10px] font-bold text-brand-black">
                            FEATURED
                          </div>
                        </div>
                      )}
                      <div className="p-5">
                        <div className="mb-2 flex items-center gap-2 text-[10px] text-brand-slate">
                          <span className="rounded-full bg-white/5 px-2 py-0.5">
                            {post.category.replace(/_/g, " ")}
                          </span>
                          <span>·</span>
                          <span>{fmt(post.publishedAt || post.createdAt)}</span>
                        </div>
                        <h3 className="font-display text-base font-bold text-white transition-colors group-hover:text-brand-crimson">
                          {post.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-brand-slate">{post.excerpt}</p>
                        <div className="mt-3 flex items-center justify-between text-xs text-brand-slate">
                          <span className="flex items-center gap-1">
                            <Clock size={12} /> {post.readingTime} min read
                          </span>
                          <span className="flex items-center gap-1 text-brand-crimson/60 transition-colors group-hover:text-brand-crimson">
                            Read more <ChevronRight size={12} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Search & Filters */}
            <div className="mb-6 flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[250px]">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-slate" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/25 outline-none focus:border-brand-crimson/50"
                />
              </div>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                    category === c
                      ? "bg-brand-crimson text-white"
                      : "bg-white/5 text-brand-slate hover:bg-white/10"
                  )}
                >
                  {c.replace(/_/g, " ")}
                </button>
              ))}
            </div>

            {/* Blog Grid */}
            {filtered.length === 0 ? (
              <div className="rounded-3xl border border-white/8 py-24 text-center text-brand-slate">
                No articles found.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((post, i) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group block overflow-hidden rounded-3xl border border-white/8 bg-white/3 transition-all hover:border-brand-crimson/30 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-crimson/5"
                    >
                      {post.coverImage ? (
                        <div className="relative h-44 overflow-hidden">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="flex h-44 items-center justify-center bg-gradient-to-br from-brand-maroon/30 to-brand-crimson/10">
                          <TrendingUp size={40} className="text-brand-crimson/40" />
                        </div>
                      )}

                      <div className="p-5">
                        <div className="mb-2 flex items-center gap-2 text-[10px] text-brand-slate">
                          <span className="rounded-full bg-white/5 px-2 py-0.5">
                            {post.category.replace(/_/g, " ")}
                          </span>
                          <span>·</span>
                          <span>{fmt(post.publishedAt || post.createdAt)}</span>
                        </div>

                        <h3 className="font-display text-base font-bold text-white transition-colors group-hover:text-brand-crimson">
                          {post.title}
                        </h3>

                        <p className="mt-1.5 line-clamp-2 text-sm text-brand-slate">{post.excerpt}</p>

                        <div className="mt-4 flex items-center justify-between text-xs text-brand-slate">
                          <span className="flex items-center gap-1">
                            <Clock size={12} /> {post.readingTime} min read
                          </span>
                          {post.tags.length > 0 && (
                            <span className="flex items-center gap-1">
                              <Tag size={10} /> {post.tags[0]}
                            </span>
                          )}
                        </div>

                        <span className="mt-3 flex items-center gap-1 text-xs font-medium text-brand-crimson/60 transition-colors group-hover:text-brand-crimson">
                          Read article <ChevronRight size={12} />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
