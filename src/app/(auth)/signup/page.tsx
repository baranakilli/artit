"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as zod from "zod"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Eye, EyeOff, ArrowRight } from "lucide-react"

const signupSchema = zod.object({
  username: zod.string().min(3, { message: "At least 3 characters" }).regex(/^[a-z0-9_]+$/, "Only lowercase letters, numbers, underscores"),
  email: zod.string().email({ message: "Enter a valid email" }),
  password: zod.string().min(6, { message: "At least 6 characters" }),
})

export default function SignupPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const supabase = createClient()

  const form = useForm<zod.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { username: "", email: "", password: "" },
  })

  async function onSubmit(values: zod.infer<typeof signupSchema>) {
    setIsLoading(true)
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { username: values.username },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      toast.error(error.message)
      setIsLoading(false)
      return
    }

    toast.success("Check your email to confirm your account!")
    router.push("/login")
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-3xl font-extrabold mb-2">
            <span className="text-[hsl(var(--primary))]">art</span>
            <span className="text-[hsl(var(--foreground))]">it</span>
          </div>
          <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">Create your account</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Join Artit and start reading and writing</p>
        </div>

        {/* Form card */}
        <div className="glass-strong rounded-2xl p-6 shadow-xl shadow-black/20">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-[hsl(var(--foreground))]">Username</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="johndoe"
                        autoComplete="username"
                        className="h-10 bg-[hsl(var(--background))] border-[hsl(var(--border))] placeholder:text-[hsl(var(--muted-foreground)/0.6)] text-[hsl(var(--foreground))]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-[hsl(var(--foreground))]">Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="name@example.com"
                        type="email"
                        autoComplete="email"
                        className="h-10 bg-[hsl(var(--background))] border-[hsl(var(--border))] placeholder:text-[hsl(var(--muted-foreground)/0.6)] text-[hsl(var(--foreground))]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-[hsl(var(--foreground))]">Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Choose a strong password"
                          autoComplete="new-password"
                          className="h-10 bg-[hsl(var(--background))] border-[hsl(var(--border))] placeholder:text-[hsl(var(--muted-foreground)/0.6)] text-[hsl(var(--foreground))] pr-10"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-10 bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-400 hover:to-orange-500 font-semibold text-sm gap-2 mt-2 shadow-sm shadow-orange-500/25 border-0"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </span>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </Form>
        </div>

        <p className="text-center text-sm text-[hsl(var(--muted-foreground))] mt-5">
          Already have an account?{" "}
          <Link href="/login" className="text-[hsl(var(--primary))] font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
