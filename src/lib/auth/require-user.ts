import "server-only"

import { redirect } from "next/navigation"

import { getCurrentUser } from "@/lib/auth/get-current-user"

/** Requires an authenticated user; redirects to login otherwise. */
export async function requireUser() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return {
    id: user.id,
    userId: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    isOnboarded: user.isOnboardingComplete,
    isOnboardingComplete: user.isOnboardingComplete,
  }
}


