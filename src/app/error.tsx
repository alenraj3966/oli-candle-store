"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="wrap empty" style={{ padding: "100px 20px 120px" }}>
      <span className="eyebrow">Something went wrong</span>
      <h3 style={{ fontSize: "2.2rem", marginTop: 10 }}>The wick needs a trim</h3>
      <p>We hit an unexpected problem loading this page. Please try again.</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }}>
        <button className="btn btn-primary" onClick={() => retry()}>
          Try again
        </button>
        <Link href="/" className="btn btn-outline">
          Go home
        </Link>
      </div>
    </div>
  );
}
