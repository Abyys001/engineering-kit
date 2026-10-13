// Shared token helpers for build.mjs (base XFAM tokens) and build-themes.mjs (panel presets).
// Zero dependencies (Node >= 20).

export const px = (v) => `${v.value}${v.unit}`;
export const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
export const leaves = (group) =>
  Object.entries(group).filter(([k, v]) => !k.startsWith("$") && v && typeof v === "object" && "$value" in v);
export const fontStack = (list) => list.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(", ");
export const shadowCss = (s) => `${px(s.offsetX)} ${px(s.offsetY)} ${px(s.blur)} ${px(s.spread)} ${s.color}`;

/** Resolver for DTCG `{a.b.c}` references inside `src`; unresolved references are pushed to `errors`. */
export function makeResolver(src, errors) {
  const get = (path) => path.split(".").reduce((node, key) => node?.[key], src);
  return function resolve(value, seen = []) {
    if (typeof value !== "string" || !value.startsWith("{")) return value;
    const ref = value.slice(1, -1);
    if (seen.includes(ref)) throw new Error(`circular reference ${[...seen, ref].join(" -> ")}`);
    const node = get(ref);
    if (node?.$value === undefined) {
      errors.push(`unresolved reference ${value}`);
      return "#ff00ff";
    }
    return resolve(node.$value, [...seen, ref]);
  };
}

export const MODES = ["light", "dark"];

/** Resolved `{ light: {role: hex}, dark: {role: hex} }` from a token tree, checking light/dark parity. */
export function resolveTheme(src, resolve, errors) {
  const theme = Object.fromEntries(
    MODES.map((m) => [m, Object.fromEntries(leaves(src.theme[m]).map(([k, v]) => [k, resolve(v.$value)]))]),
  );
  if (Object.keys(theme.light).join() !== Object.keys(theme.dark).join()) {
    errors.push("theme.light and theme.dark keys differ (names or order)");
  }
  return theme;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** [foreground role, background role, minimum ratio] — WCAG AA (7 for primary text, 3 for large/UI). */
export const CONTRAST_PAIRS = [
  ["fg", "bg", 7], ["fg", "surface", 7], ["fg-muted", "surface", 4.5], ["fg-muted", "bg", 4.5],
  ["fg-subtle", "surface", 4.5], ["fg-subtle", "bg", 4.5], ["fg", "surface-raised", 7], ["fg-muted", "surface-sunken", 4.5],
  ["brand-fg", "brand", 4.5], ["brand-fg", "brand-hover", 4.5], ["brand-subtle-fg", "brand-subtle", 4.5], ["brand", "surface", 3],
  ["market-up", "surface", 4.5], ["market-down", "surface", 4.5], ["neutral-subtle-fg", "neutral-subtle", 4.5],
  ...["success", "warning", "danger", "info"].flatMap((t) => [
    [`${t}-fg`, t, 4.5], [`${t}-subtle-fg`, `${t}-subtle`, 4.5], [t, "surface", 3],
  ]),
];

/** Checks every pair in both modes; returns report lines and pushes failures to `errors`. */
export function checkContrast(theme, errors, label = "") {
  const report = [];
  for (const mode of MODES) {
    for (const [fg, bg, min] of CONTRAST_PAIRS) {
      const ratio = contrast(theme[mode][fg], theme[mode][bg]);
      report.push(`${mode.padEnd(5)} ${fg.padEnd(18)} on ${bg.padEnd(15)} ${ratio.toFixed(2).padStart(5)} (min ${min})`);
      if (ratio < min) errors.push(`${label}${mode}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${min}:1`);
    }
  }
  return report;
}

// shadcn/ui variable names, so upstream components work without edits.
export const SHADCN_ALIASES = {
  background: "bg", foreground: "fg", card: "surface", "card-foreground": "fg",
  popover: "surface-raised", "popover-foreground": "fg", primary: "brand", "primary-foreground": "brand-fg",
  secondary: "surface-sunken", "secondary-foreground": "fg", muted: "surface-sunken", "muted-foreground": "fg-muted",
  accent: "brand-subtle", "accent-foreground": "brand-subtle-fg", destructive: "danger", "destructive-foreground": "danger-fg",
  input: "border-strong",
  sidebar: "surface", "sidebar-foreground": "fg", "sidebar-primary": "brand", "sidebar-primary-foreground": "brand-fg",
  "sidebar-accent": "brand-subtle", "sidebar-accent-foreground": "brand-subtle-fg", "sidebar-border": "border", "sidebar-ring": "ring",
};

/** CSS custom properties for one mode: every role, then the shadcn aliases (which must be re-declared
 *  wherever roles change, because `var()` in a custom property resolves where it is declared). */
export const themeBlock = (themeMode) => [
  ...Object.entries(themeMode).map(([k, v]) => `--${k}: ${v};`),
  ...Object.entries(SHADCN_ALIASES).map(([alias, role]) => `--${alias}: var(--${role});`),
  `--radius: var(--xf-radius-md);`,
];
export const indent = (lines) => lines.map((l) => `  ${l}`).join("\n");

export const dartColor = (hex) => {
  const h = hex.slice(1);
  const argb = h.length === 8 ? h.slice(6) + h.slice(0, 6) : `ff${h}`;
  return `Color(0x${argb.toUpperCase()})`;
};
export const dartNum = (n) => (Number.isInteger(n) ? `${n}.0` : `${n}`);
