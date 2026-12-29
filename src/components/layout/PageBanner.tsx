import Link from "next/link";

export function PageBanner({
  title,
  breadcrumb,
  image = "/images/page-title/page-title-1.jpg",
}: {
  title: string;
  breadcrumb: string;
  image?: string;
}) {
  return (
    <section
      className="position-relative text-white py-5"
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: 220,
        display: "flex",
        alignItems: "center",
      }}
    >
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{ background: "rgba(15, 23, 42, 0.62)" }}
      />
      <div className="container position-relative text-center py-3">
        <div className="small text-white-50 mb-2">
          <Link href="/" className="text-white text-decoration-none">Home</Link> / {breadcrumb}
        </div>
        <h1 className="display-5 fw-8 text-white mb-0">{title}</h1>
      </div>
    </section>
  );
}
