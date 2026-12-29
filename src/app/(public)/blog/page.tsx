import Link from "next/link";
import { PageBanner } from "@/components/layout/PageBanner";
import { readDb } from "@/lib/store";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function BlogPage() {
  const db = readDb();

  return (
    <>
      <PageBanner title="Real Estate Insights & Blog" breadcrumb="Blog" image="/images/page-title/page-title-4.jpg" />
      <section className="hl-section">
        <div className="container">
          <div className="row g-4">
            {db.blogPosts.map((post) => (
              <div key={post.id} className="col-lg-4 col-md-6">
                <article className="hl-card p-0 overflow-hidden h-100 d-flex flex-column">
                  <Link href={`/blog/${post.slug}`} className="position-relative d-block">
                    <img src={post.coverImage} alt={post.title} className="w-100" style={{ height: 220, objectFit: "cover" }} />
                    <span className="position-absolute bottom-0 start-0 m-3 hl-badge hl-badge-primary">
                      {formatDate(post.publishedAt)}
                    </span>
                  </Link>
                  <div className="p-4 flex-grow-1 d-flex flex-column">
                    <div className="small text-muted mb-2">{post.category} · {post.authorName}</div>
                    <h5 className="fw-7 mb-2">
                      <Link href={`/blog/${post.slug}`} className="text-dark text-decoration-none">{post.title}</Link>
                    </h5>
                    <p className="small text-muted flex-grow-1">{post.excerpt}</p>
                    <Link href={`/blog/${post.slug}`} className="small fw-7 text-primary text-decoration-none">
                      Read Article →
                    </Link>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
