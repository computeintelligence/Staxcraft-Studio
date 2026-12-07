/** Brand-accurate platform glyphs drawn as inline SVG marks. */

export function WindowsGlyph({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M3 4.15 10.4 3.1v8.05H3z" />
      <path d="M11.9 2.9 21 1.5v9.65h-9.1z" />
      <path d="M3 12.85h7.4v8.05L3 19.85z" />
      <path d="M11.9 12.85H21V22.5l-9.1-1.4z" />
    </svg>
  );
}

export function AppleGlyph({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.56-1.702" />
    </svg>
  );
}

export function AndroidGlyph({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.9 9.35a7.1 7.1 0 0 1 14.2 0H4.9Zm4.35-3.2a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6Zm5.5 0a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6Z"
      />
      <path
        d="M7.65 4.1 6.2 1.95M16.35 4.1 17.8 1.95"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <rect x="4.9" y="10.95" width="14.2" height="2.6" rx="1.3" />
    </svg>
  );
}

export function LinuxGlyph({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.4c-1.85 0-3.15 1.5-3.15 3.4v2.1c0 .6-.1 1.1-.4 1.6-1.05 1.7-2.75 3.1-3.05 5.2-.2 1.45.45 2.65 1.65 3.15 1 .4 2.05.4 2.95 1 .6.4 1.2.8 2 .8s1.4-.4 2-.8c.9-.6 1.95-.6 2.95-1 1.2-.5 1.85-1.7 1.65-3.15-.3-2.1-2-3.5-3.05-5.2-.3-.5-.4-1-.4-1.6V5.8c0-1.9-1.3-3.4-3.15-3.4Zm-1.35 4.15a.78.78 0 1 0 0 1.56.78.78 0 0 0 0-1.56Zm2.7 0a.78.78 0 1 0 0 1.56.78.78 0 0 0 0-1.56Z"
      />
      <ellipse cx="9.35" cy="19.55" rx="1.95" ry="1.15" />
      <ellipse cx="14.65" cy="19.55" rx="1.95" ry="1.15" />
    </svg>
  );
}