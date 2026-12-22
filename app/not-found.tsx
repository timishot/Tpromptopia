import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <h1>This page is a <mark>blank</mark></h1>
      <p>The prompt may have been deleted, or the link has a typo.</p>
      <Link className="button" href="/">See the prompts</Link>
    </div>
  );
}
