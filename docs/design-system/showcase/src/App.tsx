import { useEffect, useState } from "react"

import { pages } from "./pages"

/** Hash router: #/<page>. Each page is a self-contained demo; presets add their own pages. */
export function App() {
  const [hash, setHash] = useState(() => window.location.hash.slice(2))
  useEffect(() => {
    const onChange = () => setHash(window.location.hash.slice(2))
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])
  const page = pages.find((p) => p.id === hash)
  if (page) return <page.Component />
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-semibold">Kit showcase</h1>
      <ul className="mt-4 list-disc ps-6">
        {pages.map((p) => (
          <li key={p.id}>
            <a className="underline" href={`#/${p.id}`}>
              {p.title}
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}
