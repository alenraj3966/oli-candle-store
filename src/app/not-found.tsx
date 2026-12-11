import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap empty" style={{ padding: "100px 20px 120px" }}>
      <span className="eyebrow">404</span>
      <h3 style={{ fontSize: "2.4rem", marginTop: 10 }}>This flame has gone out</h3>
      <p>We couldn’t find the page you were looking for.</p>
      <Link href="/shop" className="btn btn-primary" style={{ marginTop: 22 }}>
        Back to the Collection
      </Link>
    </div>
  );
}
