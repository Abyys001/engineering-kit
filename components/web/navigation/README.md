# Navigation components (web)

`app-shell` composition is not a component in this folder — it's a layout decision. Use
`sources/web/shadcn-ui/.../blocks/sidebar-01` … `sidebar-16` (16 layouts) directly, picking the
variant that fits the product per `docs/conventions/ui-design-policy.md` §4 (compact, expandable,
workspace, grouped) — don't wrap them here, they need per-product nav data anyway.

| File | What it does |
|---|---|
| `mobile-bottom-nav.tsx` | `<MobileBottomNav items activeKey>`: fixed bottom tab bar, hard caps at 5 items, `env(safe-area-inset-bottom)` padding, `renderLink` escape hatch for Next/React Router `<Link>` |
| `account-switcher.tsx` | `<AccountSwitcher accounts activeId onSwitch>`: tenant/branch switcher on a dropdown menu |

## Dependencies
- `lucide-react` (ISC) — `Check`, `ChevronsUpDown`
- `@/components/ui/{button,dropdown-menu}` — shadcn Base UI primitives

## RTL notes
`MobileBottomNav`'s badge position uses `-end-1.5` (inline-end), not `right`, so it stays on the
correct side under `dir="rtl"`. `AccountSwitcher`'s dropdown alignment (`align="start"`) already
flips with the trigger's writing direction via the underlying popover primitive.

## a11y notes
- `MobileBottomNav` sets `aria-current="page"` on the active tab and `aria-label="Primary"` on the `<nav>`.
- `AccountSwitcher`'s selected item shows a check icon *and* is announced via the menu item's own selected state semantics — not colour alone.

## Example
```tsx
<AccountSwitcher accounts={tenants} activeId={activeTenantId} onSwitch={switchTenant} />
<MobileBottomNav
  items={[{ key: "board", label: t("nav.board"), href: "/board", icon: <LineChart className="size-5" /> }, /* ≤5 total */]}
  activeKey={currentRoute}
  renderLink={(item, children) => <Link href={item.href}>{children}</Link>}
/>
```

## Source attribution
Both files are kit-original; `account-switcher.tsx`'s dropdown API is a thin composition over
shadcn `dropdown-menu` (MIT, `sources/web/shadcn-ui`), not adapted from a specific block.
