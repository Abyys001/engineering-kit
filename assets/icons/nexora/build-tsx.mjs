#!/usr/bin/env node
// Emits apps/web/src/components/icons/brand-icons.tsx from the SVG source
// files in this kit (industries/*.svg, services/*.svg). The kit is the
// source of truth — never hand-edit the generated .tsx file.
// Run: node build-tsx.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_FILE =
  process.argv[2] ??
  join(
    __dirname,
    '../../../../SoftwareService/apps/web/src/components/icons/brand-icons.tsx',
  );

function slugsIn(group) {
  return readdirSync(join(__dirname, group))
    .filter((f) => f.endsWith('.svg'))
    .map((f) => f.replace(/\.svg$/, ''))
    .sort();
}

const industrySlugs = slugsIn('industries');
const serviceSlugs = slugsIn('services');

// Convert the SVG-source attribute spelling to the JSX/React spelling. Only
// covers the fixed attribute vocabulary used by generate-icons.mjs.
function svgToJsx(markup) {
  return markup
    .replace(/\bclass=/g, 'className=')
    .replace(/\bstroke-width=/g, 'strokeWidth=')
    .replace(/\bstroke-linecap=/g, 'strokeLinecap=')
    .replace(/\bstroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/\bstroke-dasharray=/g, 'strokeDasharray=')
    .replace(/\bfill-rule=/g, 'fillRule=')
    .replace(/\bclassName=""\s*/g, '');
}

function innerOf(group, slug) {
  const raw = readFileSync(join(__dirname, group, `${slug}.svg`), 'utf8');
  const inner = raw.replace(/^<svg[^>]*>\n?/, '').replace(/<\/svg>\s*$/, '');
  return svgToJsx(inner.trim());
}

function entry(group, slug) {
  const jsx = innerOf(group, slug)
    .split('\n')
    .map((l) => '        ' + l)
    .join('\n');
  return `  "${slug}": (\n    <>\n${jsx}\n    </>\n  ),`;
}

const entries = [
  ...industrySlugs.map((s) => entry('industries', s)),
  ...serviceSlugs.map((s) => entry('services', s)),
].join('\n');

const listLiteral = (slugs) =>
  `[${slugs.map((s) => `"${s}"`).join(', ')}] as const`;

const output = `// GENERATED FILE — do not edit by hand.
// Source of truth: engineering-kit/assets/icons/nexora (generate-icons.mjs
// defines the icons, build-tsx.mjs emits this file). To change an icon,
// edit the kit and run: node assets/icons/nexora/build-tsx.mjs
import type { ReactElement, SVGProps } from "react";

export const industryIconNames = ${listLiteral(industrySlugs)};
export const serviceIconNames = ${listLiteral(serviceSlugs)};

export type BrandIconName =
  | (typeof industryIconNames)[number]
  | (typeof serviceIconNames)[number];

const ICON_PATHS: Record<BrandIconName, ReactElement> = {
${entries}
};

export interface BrandIconProps extends SVGProps<SVGSVGElement> {
  name: BrandIconName;
  title?: string;
}

/**
 * Nexora Labs brand icon. Renders aria-hidden unless \`title\` is given.
 * Pair with a \`.group\` ancestor (or \`[data-active]\` / \`.icon-live\`) and
 * set \`--icon-accent\` to drive the icon's motion + lime accent — see
 * engineering-kit/assets/icons/nexora/icons.css.
 */
export function BrandIcon({ name, title, className, ...props }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {ICON_PATHS[name]}
    </svg>
  );
}
`;

mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, output, 'utf8');
console.log(`Wrote ${industrySlugs.length + serviceSlugs.length} icons to ${OUT_FILE}`);
