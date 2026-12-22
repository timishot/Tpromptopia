"use client";

export default function Broken({ reset }: { reset: () => void }) {
  return (
    <div className="page">
      <h1>That didn’t load</h1>
      <p>The site couldn’t reach its saved prompts. This usually passes in a minute.</p>
      <button className="button" type="button" onClick={reset}>Try again</button>
    </div>
  );
}
