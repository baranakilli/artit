"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "sonner"
import { Save } from "lucide-react"

export default function SettingsPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const supabase = createClient()

  const [fullName, setFullName] = useState("")
  const [username, setUsername] = useState("")
  const [bio, setBio] = useState("")
  const [avatarUrl, setAvatarUrl] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    async function fetchProfile() {
      if (!user) return
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single()
      if (data) {
        setFullName(data.full_name ?? "")
        setUsername(data.username ?? "")
        setBio(data.bio ?? "")
        setAvatarUrl(data.avatar_url ?? "")
      }
    }
    fetchProfile()
  }, [user, supabase])

  if (authLoading) return null
  if (!user) { router.push("/login"); return null }

  const handleSave = async () => {
    setIsSaving(true)
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, username, bio, avatar_url: avatarUrl, updated_at: new Date().toISOString() })
      .eq("id", user.id)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success("Profile updated!")
      router.refresh()
    }
    setIsSaving(false)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Settings</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Manage your profile and account preferences</p>
      </div>

      <div className="glass rounded-2xl divide-y divide-[hsl(var(--border)/0.6)]">
        {/* Avatar section */}
        <div className="p-6">
          <h2 className="text-sm font-semibold text-[hsl(var(--foreground))] mb-4">Profile Picture</h2>
          <div className="flex items-center gap-5">
            <Avatar className="h-20 w-20 ring-2 ring-[hsl(var(--border))]">
              <AvatarImage src={avatarUrl} />
              <AvatarFallback className="text-xl font-bold bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                {username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Label htmlFor="avatar" className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
                Avatar URL
              </Label>
              <Input
                id="avatar"
                placeholder="https://..."
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="mt-1.5 h-9 bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm"
              />
            </div>
          </div>
        </div>

        {/* Profile info */}
        <div className="p-6 space-y-5">
          <h2 className="text-sm font-semibold text-[hsl(var(--foreground))]">Profile Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="full_name" className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">Full Name</Label>
              <Input
                id="full_name"
                placeholder="Your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-9 bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">Username</Label>
              <Input
                id="username"
                placeholder="yourusername"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-9 bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio" className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell the community a little about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
              className="min-h-[96px] bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm resize-none"
            />
            <p className="text-[11px] text-[hsl(var(--muted-foreground))] text-right">{bio.length}/160</p>
          </div>
        </div>

        {/* Save button */}
        <div className="p-6 flex justify-end">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] font-semibold gap-2 px-6"
          >
            {isSaving ? (
              <>
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
