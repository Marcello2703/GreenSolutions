const paths = {
  add: "M12 5v14M5 12h14",
  remove: "M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6",
  edit: "m16 3 5 5-12 12-6 1 1-6ZM14 5l5 5",
  document: "M14 3H6v18h12V7ZM14 3v5h4M9 12h6M9 16h6",
  people: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 4a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  box: "m12 3 9 5v9l-9 5-9-5V8ZM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5",
  arrow: "M5 12h14m-5-5 5 5-5 5",
  print: "M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6ZM17 12h1",
} as const;

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}
