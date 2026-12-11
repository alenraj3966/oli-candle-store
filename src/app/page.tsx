import Link from "next/link";
import { CandleSvg, lookOf } from "@/components/candle/CandleSvg";
import { ArrowIcon, GiftIcon, HandIcon, LeafIcon, WickIcon } from "@/components/icons";
import { ProductCard } from "@/components/product/ProductCard";
import { getCategories, getProducts } from "@/lib/catalog";
import { inr, plural } from "@/lib/format";
import { DEFAULT_SIZE_LABEL } from "@/lib/sizes";

export default async function HomePage() {
  const [products, bestsellers, categories] = await Promise.all([
    getProducts(),
    getProducts({ bestseller: true }),
    getCategories(),
  ]);

  const bySlug = (slug: string, fallback: number) => products.find((p) => p.slug === slug) ?? products[fallback];
  const signature = bySlug("mysore-sandalwood", 0);
  const left = bySlug("rajnigandha-nights", 1);
  const right = bySlug("kesar-chai", 2);
  const signatureClassic = signature?.variants.find((v) => v.label === DEFAULT_SIZE_LABEL);

  const maxBurn = Math.max(0, ...products.flatMap((p) => p.variants.map((v) => v.burnTime)));
  const totalReviews = products.reduce((n, p) => n + p.reviewCount, 0);
  const avgRating = totalReviews
    ? products.reduce((n, p) => n + p.rating * p.reviewCount, 0) / totalReviews
    : 0;

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="fade-in">
            <span className="eyebrow">The Dusk Collection · 2026</span>
            <h1>
              Light that <em>lingers</em>
              <br />
              long after dusk.
            </h1>
            <p className="lead">
              Small-batch candles, hand-poured — rare Indian botanicals, natural soy &amp; coconut wax and
              cotton wicks, for evenings worth slowing down for.
            </p>
            <div className="ctas">
              <Link href="/shop" className="btn btn-gold">
                Shop the Collection <ArrowIcon />
              </Link>
              {signature && (
                <Link href={`/shop/${signature.slug}`} className="btn btn-ghost-light">
                  Our Signature
                </Link>
              )}
            </div>
            <div className="hero-stats">
              <div>
                <b>{maxBurn}h</b>
                <span>Max burn time</span>
              </div>
              <div>
                <b>12</b>
                <span>Rare botanicals</span>
              </div>
              <div>
                <b>{avgRating.toFixed(1)}★</b>
                <span>{(Math.floor(totalReviews / 100) * 100).toLocaleString("en-IN")}+ reviews</span>
              </div>
            </div>
          </div>

          <div className="showcase fade-in" style={{ animationDelay: ".15s" }}>
            <div className="arch" />
            <div className="pedestal" />
            {left && (
              <div className="sc-candle sc-left">
                <CandleSvg look={lookOf(left)} />
              </div>
            )}
            {right && (
              <div className="sc-candle sc-right">
                <CandleSvg look={lookOf(right)} />
              </div>
            )}
            {signature && (
              <Link href={`/shop/${signature.slug}`} className="sc-candle sc-main" aria-label={signature.name}>
                <CandleSvg look={lookOf(signature)} />
              </Link>
            )}
            {signature && signatureClassic && (
              <div className="float-tag t1">
                <span className="eyebrow" style={{ fontSize: ".6rem" }}>
                  Signature
                </span>
                <b>Sandalwood &amp; Oud</b>
                {inr(signatureClassic.price)} · {signatureClassic.jarSize}
              </div>
            )}
            <div className="float-tag t2">
              <span className="eyebrow" style={{ fontSize: ".6rem" }}>
                Up to
              </span>
              <b>{maxBurn} hours</b>of slow, even burn
            </div>
          </div>
        </div>
      </section>

      <section className="highlights">
        <div className="wrap hl-grid">
          <div className="hl">
            <div className="hl-icon"><HandIcon /></div>
            <h3>Hand-Poured</h3>
            <p>Every jar poured and finished by artisans in batches of 48.</p>
          </div>
          <div className="hl">
            <div className="hl-icon"><LeafIcon /></div>
            <h3>Natural Wax</h3>
            <p>Soy &amp; coconut blend — clean, slow and soot-free.</p>
          </div>
          <div className="hl">
            <div className="hl-icon"><WickIcon /></div>
            <h3>Cotton Wicks</h3>
            <p>Lead-free, phthalate-free, paraben-free. Always.</p>
          </div>
          <div className="hl">
            <div className="hl-icon"><GiftIcon /></div>
            <h3>Gift-Ready</h3>
            <p>Arrives in a crimson keepsake box with a handwritten note.</p>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Most Loved</span>
            <h2>Featured Bestsellers</h2>
            <p>The pours our patrons return to, season after season.</p>
          </div>
          <div className="grid">
            {bestsellers.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 46 }}>
            <Link href="/shop" className="btn btn-outline">
              View All Candles <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>

      <section className="block" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Scent Families</span>
            <h2>Find Your Evening</h2>
          </div>
          <div className="cat-grid">
            {categories.map((c) => {
              const inCat = products.filter((p) => p.category.slug === c.slug);
              const hero = inCat.find((p) => p.isBestseller) ?? inCat[0];
              return (
                <Link key={c.slug} href={`/shop?category=${c.slug}`} className="cat-tile">
                  <div className="bg" style={{ background: c.gradient }} />
                  {hero && (
                    <div className="cat-candle">
                      <CandleSvg look={lookOf(hero)} />
                    </div>
                  )}
                  <span className="eyebrow" style={{ color: "var(--color-gold-light)" }}>
                    {plural(c.productCount, "candle")}
                  </span>
                  <h3>{c.name}</h3>
                  <p>{c.blurb}</p>
                  <span className="go">
                    Explore <ArrowIcon />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="block craft">
        <div className="wrap craft-grid">
          <div>
            <span className="eyebrow">Our Craft</span>
            <h2>
              Poured slowly, <em>so they burn slowly.</em>
            </h2>
            <p>
              Each candle cures for fourteen days before it leaves our atelier, allowing fragrance oils to bind fully with
              the wax. The result is an even melt pool, a steady flame and a scent throw that reaches every corner of the
              room.
            </p>
            <Link href="/shop" className="btn btn-gold">
              Discover the Collection <ArrowIcon />
            </Link>
          </div>
          <figure className="quote">
            <blockquote>
              The Kesar Chai candle is the closest thing to my grandmother’s kitchen I’ve found. I light it every Sunday
              evening.
            </blockquote>
            <figcaption>
              <cite>— Ananya R., Bengaluru</cite>
            </figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
