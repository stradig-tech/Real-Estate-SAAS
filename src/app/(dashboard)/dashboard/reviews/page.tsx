import { Star } from "lucide-react";
import { readDb } from "@/lib/store";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function DashboardReviewsPage() {
  const db = readDb();
  return (
    <div className="hl-card">
      <h4 className="fw-8 mb-1">Property Reviews ({db.reviews.length})</h4>
      <p className="small text-muted mb-4">Verified feedback submitted across listings.</p>
      <div className="d-flex flex-column gap-3">
        {db.reviews.map((r) => (
          <div key={r.id} className="border rounded-3 p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div className="d-flex align-items-center gap-2">
                <img src={r.authorAvatar} alt={r.authorName} style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover" }} />
                <div>
                  <div className="fw-7 small">{r.authorName}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>{formatDate(r.createdAt)}</div>
                </div>
              </div>
              <div className="d-flex gap-1 text-warning">
                {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
              </div>
            </div>
            <div className="fw-7 small mb-1">{r.title}</div>
            <p className="small text-muted mb-0">{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
