import { HomePageContent } from "@/components/home-page-content"

/** Feed loads in the browser so you see Supabase requests in DevTools and always get fresh data. */
export const dynamic = "force-dynamic"
export const revalidate = 0

export default function Home() {
  return <HomePageContent />
}
