import Link from "next/link";
import { Eye, Settings } from "lucide-react";

export function DraftPreviewBanner({ versionNumber, homeVariant }: { versionNumber: number; homeVariant: string }) {
  return (
    <div className="hl-draft-banner">
      <div className="d-flex align-items-center gap-2">
        <Eye size={16} className="text-info" />
        <span>
          <strong>CMS Draft Preview Active</strong> — Viewing unpublished revision{" "}
          <span className="badge bg-info text-dark">v{versionNumber}</span> ({homeVariant})
        </span>
      </div>
      <div className="d-flex align-items-center gap-2">
        <Link href="/admin/cms" className="btn btn-sm btn-primary rounded-pill d-inline-flex align-items-center gap-1">
          <Settings size={13} /> Back to Studio
        </Link>
        <a href="/api/draft?disable=1&redirect=/" className="btn btn-sm btn-outline-light rounded-pill">
          Exit Preview
        </a>
      </div>
    </div>
  );
}
