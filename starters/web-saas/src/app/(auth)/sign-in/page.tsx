import { SignInForm } from "./sign-in-form"

export const metadata = { title: "Sign in" }

// `next` is read here (server) and passed down: calling useSearchParams() in the form would make Next
// skip server rendering of the whole page until JS loads, which pushed LCP past 3 s on slow mobile.
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams
  return <SignInForm nextParam={typeof next === "string" ? next : null} />
}
