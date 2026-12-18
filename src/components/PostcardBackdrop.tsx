/** Light ink patterns scale with the postcard; the painted scene stays untouched. */
import { useId } from "react";
export function PostcardBackdrop({ pattern }: { pattern: string }) {
  const id = `postcard-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (pattern === "plain" || pattern === "snow") return null;
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="48" height="42" patternUnits="userSpaceOnUse">
          {pattern === "stars" ? (
            <>
              <path d="m12 7 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="currentColor" />
              <circle cx="36" cy="32" r="1.5" fill="currentColor" />
            </>
          ) : (
            <path
              d="M24 15c-15-16-23 5-2 2-13 13 3 19 2 0 0 19 16 13 2 0 21 3 13-18-2-2m-2 4-6 15m10-15 6 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
