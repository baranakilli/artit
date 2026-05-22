"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/components/providers/auth-provider"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, PenSquare, User, LogOut, Settings, Bookmark, FileText } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const navLinks = [
  { name: "Feed", href: "/" },
  { name: "Saved", href: "/saved" },
]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const supabase = createClient()

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast.error(error.message)
    } else {
      router.push("/")
      router.refresh()
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Glassmorphism bar */}
      <div className="bg-[hsl(var(--background)/0.75)] backdrop-blur-xl border-b border-[hsl(var(--border)/0.6)]">
        <div className="max-w-6xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6">

          {/* Left: Logo + Nav */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <span className="text-2xl font-extrabold tracking-tight leading-none">
                <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">art</span>
                <span className="text-[hsl(var(--foreground))]">it</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-0.5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-150",
                    pathname === link.href
                      ? "text-[hsl(var(--foreground))] bg-[hsl(var(--accent))]"
                      : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]"
                  )}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {!isLoading && user ? (
              <>
                <Link href="/write" className="hidden sm:flex">
                  <button className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-semibold hover:from-orange-400 hover:to-orange-500 transition-all duration-150 shadow-sm shadow-orange-500/20 hover:shadow-orange-500/30">
                    <PenSquare className="h-3.5 w-3.5" />
                    Write
                  </button>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger render={
                    <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[hsl(var(--accent))] transition-colors outline-none">
                      <Avatar className="h-7 w-7 ring-2 ring-orange-500/25">
                        <AvatarImage src={user.user_metadata.avatar_url} />
                        <AvatarFallback className="text-[11px] font-bold bg-gradient-to-br from-orange-500/20 to-orange-600/10 text-orange-400">
                          {(user.user_metadata.username ?? user.email ?? "U")[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:block text-xs font-medium text-[hsl(var(--foreground))] max-w-[80px] truncate">
                        {user.user_metadata.username ?? user.email}
                      </span>
                    </button>
                  }>
                    <span />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-52 bg-[hsl(var(--popover))] border-[hsl(var(--border))] shadow-2xl shadow-black/30 p-1.5 rounded-xl"
                  >
                    <div className="px-2.5 py-2 mb-1 border-b border-[hsl(var(--border))]">
                      <p className="text-sm font-semibold text-[hsl(var(--foreground))] truncate">
                        {user.user_metadata.username ?? "User"}
                      </p>
                      <p className="text-[11px] text-[hsl(var(--muted-foreground))] truncate mt-0.5">{user.email}</p>
                    </div>

                    <DropdownMenuItem className="rounded-lg text-sm gap-2 px-2.5 py-2 cursor-pointer">
                      <Link href={`/profile/${user.user_metadata.username}`} className="flex items-center gap-2 w-full">
                        <User className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-lg text-sm gap-2 px-2.5 py-2 cursor-pointer">
                      <Link href="/my-articles" className="flex items-center gap-2 w-full">
                        <FileText className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                        My articles
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-lg text-sm gap-2 px-2.5 py-2 cursor-pointer">
                      <Link href="/saved" className="flex items-center gap-2 w-full">
                        <Bookmark className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                        Bookmarks
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-lg text-sm gap-2 px-2.5 py-2 cursor-pointer">
                      <Link href="/settings" className="flex items-center gap-2 w-full">
                        <Settings className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                        Settings
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="my-1.5 bg-[hsl(var(--border))]" />

                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="rounded-lg text-sm gap-2 px-2.5 py-2 cursor-pointer text-red-400 focus:text-red-400 focus:bg-red-500/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : !isLoading ? (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] text-xs h-8">
                    Log in
                  </Button>
                </Link>
                <Link href="/signup">
                  <button className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-semibold hover:from-orange-400 hover:to-orange-500 transition-all duration-150 shadow-sm shadow-orange-500/20">
                    Sign up
                  </button>
                </Link>
              </div>
            ) : (
              <div className="h-7 w-7 rounded-full bg-[hsl(var(--muted))] animate-pulse" />
            )}

            {/* Mobile hamburger */}
            <Sheet>
              <SheetTrigger render={
                <button className="md:hidden flex items-center justify-center h-8 w-8 rounded-lg hover:bg-[hsl(var(--accent))] transition-colors">
                  <Menu className="h-4 w-4" />
                </button>
              }>
                <span />
              </SheetTrigger>
              <SheetContent side="right" className="bg-[hsl(var(--background))] border-l border-[hsl(var(--border))] w-72 p-0">
                <div className="flex flex-col h-full p-6 pt-10">
                  <div className="mb-8">
                    <span className="text-2xl font-extrabold">
                      <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">art</span>
                      <span className="text-[hsl(var(--foreground))]">it</span>
                    </span>
                  </div>
                  <nav className="flex flex-col gap-1">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          "px-3 py-2.5 text-sm font-medium rounded-xl transition-colors",
                          pathname === link.href
                            ? "bg-orange-500/12 text-orange-400"
                            : "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))]"
                        )}
                      >
                        {link.name}
                      </Link>
                    ))}
                    {user && (
                      <>
                        <Link href="/write" className="px-3 py-2.5 text-sm font-medium rounded-xl text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))] transition-colors">
                          Write Article
                        </Link>
                        <Link href={`/profile/${user.user_metadata.username}`} className="px-3 py-2.5 text-sm font-medium rounded-xl text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))] transition-colors">
                          Profile
                        </Link>
                        <Link href="/my-articles" className="px-3 py-2.5 text-sm font-medium rounded-xl text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))] transition-colors">
                          My articles
                        </Link>
                      </>
                    )}
                  </nav>
                  {!user && (
                    <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-[hsl(var(--border))]">
                      <Link href="/login">
                        <Button variant="outline" className="w-full">Log in</Button>
                      </Link>
                      <Link href="/signup">
                        <button className="w-full py-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold text-sm hover:from-orange-400 hover:to-orange-500 transition-all">
                          Sign up free
                        </button>
                      </Link>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
