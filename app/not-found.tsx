import Link from "next/link";

// Only reached for URLs outside any language (rare: the middleware adds one).
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <p>
          Page not found. <Link href="/en">Go to Samjho</Link>
        </p>
      </body>
    </html>
  );
}
