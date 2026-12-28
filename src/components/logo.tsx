// The logo: an "i" that bends into an "L", drawn like a line with a station.
// The same shape is in src/app/icon.svg, favicon.ico and apple-icon.png.
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight">
      <svg
        aria-hidden="true"
        viewBox="12 6 42 46"
        className="h-7 w-auto fill-none stroke-current stroke-[7]"
      >
        <circle cx="23" cy="17" r="7" />
        <path d="M23 30v7q0 10 10 10h19" />
      </svg>
      <span className="pt-1">InternLine</span>
    </span>
  );
}
