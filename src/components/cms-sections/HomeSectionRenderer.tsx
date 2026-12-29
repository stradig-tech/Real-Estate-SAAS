import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, Phone, ShieldCheck, Star } from "lucide-react";
import type { DatabaseState, SectionBlock } from "@/types/domain";
import { getEnrichedProperties } from "@/lib/store";
import { PropertySearchBar } from "@/components/property/PropertySearchBar";
import { InteractivePropertyMap } from "@/components/map/InteractivePropertyMap";
import { HeroRotatingWord } from "./HeroRotatingWord";
import { HeroBackgroundSlider } from "./HeroBackgroundSlider";
import { FeaturedPropertiesSection } from "./FeaturedPropertiesSection";
import { SplitExplorerSection } from "./SplitExplorerSection";
import { formatDate, formatPrice } from "@/lib/format";

interface RendererProps {
  sections: SectionBlock[];
  db: DatabaseState;
  savedIds: string[];
}

export function HomeSectionRenderer({ sections, db, savedIds }: RendererProps) {
  const properties = getEnrichedProperties(db, false);
  const agents = db.users.filter((u) => u.role === "AGENT" || u.role === "AGENCY_OWNER");
  const countByCity = (slug: string) => properties.filter((p) => p.citySlug === slug).length;
  const countByType = (slug: string) => properties.filter((p) => p.propertyTypeSlug === slug).length;

  return (
    <>
      {sections
        .filter((s) => s.enabled)
        .map((section) => {
          const surfaceClass =
            section.surface === "soft"
              ? "bg-primary-new"
              : section.surface === "rounded-soft"
              ? "mx-md-4 my-4 bg-primary-new radius-30"
              : "";

          switch (section.type) {
            case "hero_v1":
            case "hero_v3":
            case "hero_v5": {
              const defaultSlides =
                section.type === "hero_v5"
                  ? ["/images/slider/slider-5.jpg", "/images/slider/slider-5-1.jpg", "/images/slider/slider-5-3.jpg"]
                  : section.type === "hero_v3"
                  ? ["/images/slider/slider-5-3.jpg", "/images/slider/slider-5-2.jpg", "/images/slider/slider-5-1.jpg"]
                  : ["/images/slider/slider-1.jpg", "/images/slider/slider-5-1.jpg", "/images/slider/slider-5.jpg"];
              const slides =
                section.backgroundImages && section.backgroundImages.length > 0
                  ? section.backgroundImages
                  : section.backgroundImage
                  ? [section.backgroundImage, ...defaultSlides.filter((img) => img !== section.backgroundImage)].slice(0, 3)
                  : defaultSlides;

              return (
                <section
                  key={section.id}
                  className="hl-hero-section position-relative overflow-hidden"
                  style={{
                    minHeight: section.type === "hero_v5" ? 680 : 620,
                    paddingTop: section.type === "hero_v5" ? 130 : 96,
                  }}
                >
                  <HeroBackgroundSlider images={slides} />
                  <div className="container hl-hero-content">
                    <div className={section.type === "hero_v3" ? "row align-items-center g-5" : "text-center mx-auto"} style={section.type === "hero_v3" ? undefined : { maxWidth: 960 }}>
                      <div className={section.type === "hero_v3" ? "col-lg-6" : ""}>
                        <h1 className="display-4 fw-8 text-white mb-3" style={{ lineHeight: 1.12 }}>
                          {section.title || "Find Your"}{" "}
                          <HeroRotatingWord words={section.rotatingWords || ["Dream Home", "Perfect Home"]} />
                        </h1>
                        <p className="lead text-white-50 mb-4 mx-auto" style={{ maxWidth: 680 }}>
                          {section.description}
                        </p>
                        {section.type === "hero_v3" && (
                          <div className="d-flex gap-3 mt-4">
                            <Link href="/properties" className="tf-btn primary px-4 py-3 text-decoration-none fw-6">
                              Explore Listings
                            </Link>
                            <Link href="/pricing" className="btn btn-outline-light rounded-pill px-4 py-3 fw-6">
                              SaaS Plans
                            </Link>
                          </div>
                        )}
                      </div>

                      <div className={section.type === "hero_v3" ? "col-lg-6" : "mt-4 text-start"}>
                        <PropertySearchBar
                          propertyTypes={db.propertyTypes}
                          cities={db.cities}
                          amenities={db.amenities}
                          compact={section.type === "hero_v3"}
                        />
                      </div>
                    </div>
                  </div>
                </section>
              );
            }

            case "hero_v2":
              return (
                <section key={section.id} className="bg-primary-new py-5">
                  <div className="container py-lg-4">
                    <div className="row align-items-center g-5">
                      <div className="col-lg-6">
                        <div className="hl-section-title-sub">Verified Real Estate SaaS</div>
                        <h1 className="display-4 fw-8 mb-3" style={{ lineHeight: 1.12 }}>
                          {section.title || "Find A Home That"}{" "}
                          <HeroRotatingWord words={section.rotatingWords || ["Fits Perfectly"]} />
                        </h1>
                        <p className="text-muted fs-6 mb-4">{section.description}</p>
                        <PropertySearchBar
                          propertyTypes={db.propertyTypes}
                          cities={db.cities}
                          amenities={db.amenities}
                          surface="light"
                          compact
                        />
                      </div>
                      <div className="col-lg-6">
                        <div className="row g-3">
                          <div className="col-8">
                            <img
                              src={section.backgroundImage || "/images/slider/slider-2.jpg"}
                              alt="Featured architecture"
                              className="w-100 rounded-4 shadow"
                              style={{ height: 420, objectFit: "cover" }}
                            />
                          </div>
                          <div className="col-4 d-flex flex-column gap-3">
                            <img
                              src={section.secondaryImage || "/images/slider/slider-2-1.jpg"}
                              alt="Interior design"
                              className="w-100 rounded-4 shadow-sm"
                              style={{ height: 202, objectFit: "cover" }}
                            />
                            <img
                              src="/images/home/house-4.jpg"
                              alt="Modern residence"
                              className="w-100 rounded-4 shadow-sm"
                              style={{ height: 202, objectFit: "cover" }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );

            case "hero_map":
              return (
                <section key={section.id} className="py-4 bg-primary-new">
                  <div className="container-fluid px-lg-4 px-3">
                    <InteractivePropertyMap properties={properties} height={500} />
                    <div className="container position-relative" style={{ marginTop: -36, zIndex: 25 }}>
                      <PropertySearchBar
                        propertyTypes={db.propertyTypes}
                        cities={db.cities}
                        amenities={db.amenities}
                        surface="light"
                      />
                    </div>
                  </div>
                </section>
              );

            case "categories_strip":
              return (
                <section key={section.id} className="border-bottom bg-white py-3">
                  <div className="container-fluid px-lg-4 px-3">
                    <div className="d-flex gap-3 overflow-auto pb-1">
                      {db.propertyTypes.map((pt) => (
                        <Link
                          key={pt.id}
                          href={`/properties?type=${pt.slug}`}
                          className="d-flex align-items-center gap-2 px-4 py-2 rounded-pill border bg-white text-dark text-decoration-none flex-shrink-0 fw-6 small"
                        >
                          <span className={`icon ${pt.icon} text-primary`} style={{ fontSize: 18 }} />
                          <span>{pt.name}</span>
                          <span className="badge rounded-pill bg-light text-muted">{countByType(pt.slug)}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "categories_carousel":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <div className="text-center mb-5">
                      {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                      <h2 className="fw-8">{section.title || "Try Searching For"}</h2>
                    </div>
                    <div className="row g-3">
                      {db.propertyTypes.map((pt) => (
                        <div key={pt.id} className="col-lg-2 col-md-4 col-6">
                          <Link
                            href={`/properties?type=${pt.slug}`}
                            className="hl-card text-center text-decoration-none text-dark d-block h-100"
                          >
                            <div
                              className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle"
                              style={{ width: 64, height: 64, background: "var(--hl-primary-soft)" }}
                            >
                              <span className={`icon ${pt.icon} text-primary`} style={{ fontSize: 28 }} />
                            </div>
                            <div className="fw-7 mb-1">{pt.name}</div>
                            <div className="small text-muted">{countByType(pt.slug)} Listings</div>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "split_explorer":
              return (
                <section key={section.id} className="bg-white">
                  <SplitExplorerSection
                    title={section.title}
                    properties={properties.slice(0, section.limit || 12)}
                    savedIds={savedIds}
                  />
                </section>
              );

            case "featured_properties":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <FeaturedPropertiesSection
                      subtitle={section.subtitle}
                      title={section.title}
                      properties={properties}
                      propertyTypes={db.propertyTypes}
                      savedIds={savedIds}
                      limit={section.limit || 6}
                    />
                  </div>
                </section>
              );

            case "locations_carousel":
            case "locations_grid":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <div className="text-center mb-5">
                      {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                      <h2 className="fw-8">{section.title || "Our Location For You"}</h2>
                    </div>
                    <div className="row g-4">
                      {db.cities.slice(0, section.limit || 6).map((city, idx) => (
                        <div
                          key={city.id}
                          className={
                            section.type === "locations_grid" && (idx === 0 || idx === 5)
                              ? "col-lg-6 col-md-6"
                              : "col-lg-4 col-md-6"
                          }
                        >
                          <Link
                            href={`/properties?city=${city.slug}`}
                            className="position-relative d-block rounded-4 overflow-hidden text-decoration-none shadow-sm"
                            style={{ height: 260 }}
                          >
                            <img
                              src={city.imageUrl}
                              alt={city.name}
                              className="w-100 h-100"
                              style={{ objectFit: "cover", transition: "transform 0.35s ease" }}
                            />
                            <div
                              className="position-absolute bottom-0 start-0 end-0 p-4 text-white"
                              style={{ background: "linear-gradient(180deg, transparent 0%, rgba(15,23,42,0.82) 100%)" }}
                            >
                              <div className="small text-white-50">{countByCity(city.slug)} Properties</div>
                              <h5 className="fw-8 text-white mb-0 d-flex align-items-center justify-content-between">
                                <span>{city.name}, {city.state}</span>
                                <ArrowRight size={18} />
                              </h5>
                            </div>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "services":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <div className="text-center mb-5">
                      {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                      <h2 className="fw-8">{section.title || "What We Do?"}</h2>
                    </div>
                    <div className="row g-4">
                      {(section.items || []).map((item) => (
                        <div key={item.id} className="col-lg-4 col-md-6">
                          <div className="hl-card h-100 text-center p-4">
                            {item.icon && (
                              <img
                                src={item.icon}
                                alt={item.title}
                                className="mx-auto mb-3"
                                style={{ height: 68, width: "auto" }}
                              />
                            )}
                            <h5 className="fw-7 mb-2">{item.title}</h5>
                            <p className="small text-muted mb-3">{item.description}</p>
                            <Link href={item.href || "/properties"} className="fw-6 text-primary text-decoration-none small d-inline-flex align-items-center gap-1">
                              Learn More <ArrowRight size={14} />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "benefits":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <div className="row align-items-center g-5">
                      <div className="col-lg-6">
                        <img
                          src={section.backgroundImage || "/images/banner/img-w-text1.jpg"}
                          alt={section.title || "Why Choose Homelengo"}
                          className="w-100 rounded-4 shadow"
                          style={{ maxHeight: 500, objectFit: "cover" }}
                        />
                      </div>
                      <div className="col-lg-6">
                        {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                        <h2 className="fw-8 mb-3">{section.title || "Why Choose Homelengo"}</h2>
                        <p className="text-muted mb-4">{section.description}</p>
                        <div className="d-flex flex-column gap-3">
                          {(section.items || []).map((item) => (
                            <div key={item.id} className="bg-white rounded-4 p-3 border d-flex gap-3 align-items-start">
                              <div className="hl-kpi-icon" style={{ width: 48, height: 48 }}>
                                <CheckCircle2 size={22} />
                              </div>
                              <div>
                                <h6 className="fw-7 mb-1">{item.title}</h6>
                                <p className="small text-muted mb-0">{item.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );

            case "top_properties":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <div className="d-flex flex-wrap align-items-end justify-content-between mb-4 gap-2">
                      <div>
                        {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                        <h2 className="fw-8 mb-0">{section.title || "Best Property Value"}</h2>
                      </div>
                      <Link href="/properties?sort=price_desc" className="btn btn-outline-primary rounded-pill px-4 fw-6">
                        View All Top Homes
                      </Link>
                    </div>
                    <div className="row g-4">
                      {properties.slice(0, 1).map((lead) => (
                        <div key={lead.id} className="col-lg-6">
                          <Link
                            href={`/properties/${lead.slug}`}
                            className="d-block position-relative rounded-4 overflow-hidden h-100 text-decoration-none shadow"
                            style={{ minHeight: 380 }}
                          >
                            <img src={lead.images[0]} alt={lead.title} className="w-100 h-100" style={{ objectFit: "cover" }} />
                            <div className="position-absolute bottom-0 start-0 end-0 p-4 text-white" style={{ background: "linear-gradient(180deg, transparent 0%, rgba(15,23,42,0.88) 100%)" }}>
                              <span className="hl-badge hl-badge-primary mb-2">Spotlight Deal</span>
                              <h4 className="fw-8 text-white mb-1">{lead.title}</h4>
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="small text-white-50">{lead.address}</span>
                                <strong className="h5 text-white mb-0">{formatPrice(lead.price, lead.currency, lead.pricePeriod)}</strong>
                              </div>
                            </div>
                          </Link>
                        </div>
                      ))}
                      <div className="col-lg-6 d-flex flex-column gap-3">
                        {properties.slice(1, section.limit || 4).map((p) => (
                          <Link
                            key={p.id}
                            href={`/properties/${p.slug}`}
                            className="hl-card d-flex gap-3 p-3 text-decoration-none text-dark align-items-center"
                          >
                            <img
                              src={p.images[0]}
                              alt={p.title}
                              style={{ width: 120, height: 92, borderRadius: 12, objectFit: "cover", flexShrink: 0 }}
                            />
                            <div className="min-w-0 flex-grow-1">
                              <div className="small text-primary fw-6">{p.propertyTypeName}</div>
                              <div className="fw-7 text-truncate">{p.title}</div>
                              <div className="small text-muted text-truncate mb-1">{p.address}</div>
                              <div className="fw-8 text-dark">{formatPrice(p.price, p.currency, p.pricePeriod)}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              );

            case "testimonials":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <div className="text-center mb-5">
                      {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                      <h2 className="fw-8">{section.title || "What People Say"}</h2>
                    </div>
                    <div className="row g-4">
                      {db.testimonials.map((t) => (
                        <div key={t.id} className="col-lg-4 col-md-6">
                          <div className="hl-card h-100 d-flex flex-column p-4">
                            <div className="d-flex gap-1 text-warning mb-3">
                              {Array.from({ length: t.rating }).map((_, i) => (
                                <Star key={i} size={16} fill="currentColor" />
                              ))}
                            </div>
                            <p className="text-muted flex-grow-1">&ldquo;{t.quote}&rdquo;</p>
                            <div className="d-flex align-items-center gap-3 pt-3 border-top">
                              <img
                                src={t.avatarUrl}
                                alt={t.name}
                                style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }}
                              />
                              <div>
                                <div className="fw-7 small">{t.name}</div>
                                <div className="text-muted" style={{ fontSize: 12 }}>{t.role}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "agents":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <div className="d-flex flex-wrap align-items-end justify-content-between mb-4 gap-2">
                      <div>
                        {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                        <h2 className="fw-8 mb-0">{section.title || "Meet Our Agents"}</h2>
                      </div>
                      <Link href="/agents" className="btn btn-outline-primary rounded-pill px-4 fw-6">
                        View All Agents
                      </Link>
                    </div>
                    <div className="row g-4">
                      {agents.slice(0, section.limit || 4).map((agent) => (
                        <div key={agent.id} className="col-lg-3 col-md-6">
                          <div className="hl-card p-0 overflow-hidden h-100">
                            <Link href={`/agents/${agent.slug}`} className="d-block">
                              <img
                                src={agent.avatarUrl}
                                alt={agent.name}
                                className="w-100"
                                style={{ height: 270, objectFit: "cover" }}
                              />
                            </Link>
                            <div className="p-3 d-flex align-items-center justify-content-between">
                              <div className="min-w-0">
                                <Link
                                  href={`/agents/${agent.slug}`}
                                  className="fw-7 text-dark text-decoration-none d-flex align-items-center gap-1"
                                >
                                  {agent.name}
                                  {agent.isVerified && <ShieldCheck size={14} className="text-primary" />}
                                </Link>
                                <div className="small text-muted text-truncate">{agent.title}</div>
                              </div>
                              <div className="d-flex gap-1">
                                <a href={`tel:${agent.phone}`} className="btn btn-sm btn-light rounded-circle border" aria-label="Call agent">
                                  <Phone size={13} />
                                </a>
                                <a href={`mailto:${agent.email}`} className="btn btn-sm btn-light rounded-circle border" aria-label="Email agent">
                                  <Mail size={13} />
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "partners":
              return (
                <section key={section.id} className={`py-5 border-top border-bottom ${surfaceClass}`}>
                  <div className="container text-center">
                    {section.subtitle && <div className="small fw-6 text-muted mb-4">{section.subtitle}</div>}
                    <div className="row g-4 align-items-center justify-content-center">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div key={n} className="col-lg-2 col-md-4 col-4">
                          <img
                            src={`/images/partner/partner${n}.svg`}
                            alt={`Partner ${n}`}
                            style={{ maxHeight: 38, opacity: 0.72, filter: "grayscale(1)" }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "latest_blog":
              return (
                <section key={section.id} className={`hl-section ${surfaceClass}`}>
                  <div className="container">
                    <div className="text-center mb-5">
                      {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                      <h2 className="fw-8">{section.title || "From Our Blog"}</h2>
                    </div>
                    <div className="row g-4">
                      {db.blogPosts.slice(0, section.limit || 3).map((post) => (
                        <div key={post.id} className="col-lg-4 col-md-6">
                          <article className="hl-card p-0 overflow-hidden h-100 d-flex flex-column">
                            <Link href={`/blog/${post.slug}`} className="position-relative d-block">
                              <img
                                src={post.coverImage}
                                alt={post.title}
                                className="w-100"
                                style={{ height: 220, objectFit: "cover" }}
                              />
                              <span className="position-absolute bottom-0 start-0 m-3 hl-badge hl-badge-primary">
                                {formatDate(post.publishedAt)}
                              </span>
                            </Link>
                            <div className="p-4 flex-grow-1 d-flex flex-column">
                              <div className="small text-muted mb-2">{post.authorName} · {post.category}</div>
                              <h5 className="fw-7 mb-2">
                                <Link href={`/blog/${post.slug}`} className="text-dark text-decoration-none">
                                  {post.title}
                                </Link>
                              </h5>
                              <p className="small text-muted mb-0 flex-grow-1">{post.excerpt}</p>
                            </div>
                          </article>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case "cta_banner":
              return (
                <section key={section.id} className="hl-section-sm">
                  <div className="container">
                    <div
                      className="rounded-4 p-4 p-lg-5 d-flex flex-wrap align-items-center justify-content-between gap-4"
                      style={{ background: "var(--hl-primary-soft)" }}
                    >
                      <div style={{ maxWidth: 620 }}>
                        {section.subtitle && <div className="hl-section-title-sub">{section.subtitle}</div>}
                        <h2 className="fw-8 mb-2">{section.title}</h2>
                        <p className="text-muted mb-3">{section.description}</p>
                        <Link
                          href={section.ctaHref || "/pricing"}
                          className="tf-btn primary d-inline-flex align-items-center gap-2 px-4 py-3 text-decoration-none fw-6"
                        >
                          {section.ctaLabel || "Get Started"} <ArrowRight size={17} />
                        </Link>
                      </div>
                      {section.backgroundImage && (
                        <img
                          src={section.backgroundImage}
                          alt="Become partner"
                          style={{ maxHeight: 240, width: "auto" }}
                        />
                      )}
                    </div>
                  </div>
                </section>
              );

            default:
              return null;
          }
        })}
    </>
  );
}
