// Same colours as the web app (src/app/globals.css in the web repo) and the design canvas.
export const colors = {
  brand: "#17733f",
  brandDark: "#0f5a30",
  brandTint: "#e7f3ec",
  ink: "#1a1d1b",
  muted: "#5b635e",
  line: "#e3e6e1",
  lineSoft: "#eef0ec",
  field: "#d5dad5",
  canvas: "#f6f7f5",
  white: "#ffffff",
  amber: "#7a4f00",
  amberTint: "#fff3dc",
  danger: "#b42318",
  dangerTint: "#fdecea",
  unreadTint: "#f9fcfa",
  /** Expenses bars on Reports (the website's chart colour). */
  costBar: "#d08a1e",
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 10, md: 14, lg: 16, pill: 999 } as const;

export const text = {
  title: { fontSize: 22, fontWeight: "700", color: colors.ink },
  heading: { fontSize: 18, fontWeight: "700", color: colors.ink },
  section: { fontSize: 13, fontWeight: "700", color: colors.ink },
  body: { fontSize: 15, color: colors.ink },
  row: { fontSize: 14, fontWeight: "600", color: colors.ink },
  sub: { fontSize: 12, color: colors.muted },
  label: { fontSize: 12, fontWeight: "600", color: colors.muted },
} as const;

/** Minimum touch target, in points. */
export const touch = 44;
