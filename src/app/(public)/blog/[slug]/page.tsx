import { notFound } from "next/navigation";
import Link from "next/link";
import { readDb } from "@/lib/store";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = readDb();
  const post = db.blogPosts.find((b) => b.slug === slug);
  if (!post) notFound();

  return (
    <article className="py-5 bg-light">
      <div className="container" style={{ maxWidth: 860 }}>
        <div className="small text-muted mb-2">
          <Link href="/blog" className="text-decoration-none">Blog</Link> / {post.category}
        </div>
        <h1 className="display-5 fw-8 mb-3">{post.title}</h1>
        <div className="d-flex align-items-center gap-3 mb-4">
          <img
            src={post.authorAvatar}
            alt={post.authorName}
            style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }}
          />
          <div>
            <div className="fw-7 small">{post.authorName}</div>
            <div className="text-muted small">{formatDate(post.publishedAt)}</div>
          </div>
        </div>

        <img
          src={post.coverImage}
          alt={post.title}
          className="w-100 rounded-4 shadow-sm mb-4"
          style={{ maxHeight: 460, objectFit: "cover" }}
        />

        <div className="hl-card p-4 p-md-5">
          {post.content.split("\n\n").map((para, idx) => (
            <p key={idx} className="mb-3" style={{ lineHeight: 1.85, fontSize: 16 }}>
              {para}
            </p>
          ))}
          <div className="d-flex flex-wrap gap-2 pt-3 border-top mt-4">
            {post.tags.map((tag) => (
              <span key={tag} className="hl-badge hl-badge-muted">#{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
