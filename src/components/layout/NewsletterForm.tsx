"use client";

import { useUIStore } from "@/store/ui";

export function NewsletterForm() {
  const toast = useUIStore((s) => s.toast);
  return (
    <form
      className="news"
      onSubmit={(e) => {
        e.preventDefault();
        e.currentTarget.reset();
        toast("Welcome to The Dusk Letter");
      }}
    >
      <input type="email" placeholder="Your email address" required aria-label="Email" />
      <button type="submit">Join</button>
    </form>
  );
}
