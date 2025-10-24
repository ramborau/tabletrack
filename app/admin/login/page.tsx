"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Lock, Mail, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@noelclub.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // TEMPORARY: Auto-redirect to dashboard (auth bypassed)
  useEffect(() => {
    router.push("/admin/dashboard");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const { data, error: authError } = await authClient.signIn.email({
        email,
        password,
      });

      if (authError) {
        setError(authError.message ||  "Invalid email or password");
        setIsLoading(false);
        return;
      }

      // Redirect to admin dashboard - role check will happen there
      router.push("/admin/dashboard");
    } catch (err) {
      setError("An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-bg p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-block rounded-full bg-golden/10 p-4">
            <Lock className="h-12 w-12 text-golden" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Noel Club Admin</h1>
          <p className="mt-2 text-muted-foreground">
            Sign in to access the admin dashboard
          </p>
        </div>

        {/* Login Form */}
        <div className="rounded-2xl border border-golden/30 bg-dark-surface p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <Label htmlFor="email" className="text-foreground">
                Email Address
              </Label>
              <div className="relative mt-2">
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 bg-dark-bg pl-12 border-golden focus:border-golden focus:outline-none focus-visible:ring-2 focus-visible:ring-golden/50"
                  placeholder="admin@noelclub.com"
                  required
                  disabled={isLoading}
                />
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-golden" />
              </div>
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password" className="text-foreground">
                Password
              </Label>
              <div className="relative mt-2">
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 bg-dark-bg pl-12 border-golden focus:border-golden focus:outline-none focus-visible:ring-2 focus-visible:ring-golden/50"
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                />
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-golden" />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/50 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Demo Credentials Info */}
            <div className="rounded-lg bg-golden/5 border border-golden/30 p-3 text-sm text-muted-foreground">
              <p className="font-semibold text-golden">Demo Credentials:</p>
              <p className="mt-1">Email: admin@noelclub.com</p>
              <p>Password: admin123</p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                "w-full rounded-full py-4 font-bold transition-all",
                isLoading
                  ? "cursor-not-allowed bg-border text-muted-foreground"
                  : "bg-golden text-dark-bg hover:bg-golden-dark active:scale-95"
              )}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Signing in...
                </div>
              ) : (
                "Sign In to Admin Dashboard"
              )}
            </button>
          </form>

          {/* Other Login Links */}
          <div className="mt-6 space-y-2 border-t border-golden/20 pt-6 text-center text-sm">
            <p className="text-muted-foreground">Staff Login:</p>
            <div className="flex justify-center gap-4">
              <a
                href="/gatekeeper/login"
                className="text-golden hover:underline"
              >
                Gatekeeper
              </a>
              <span className="text-muted-foreground">•</span>
              <a
                href="/waiter/login"
                className="text-golden hover:underline"
              >
                Waiter
              </a>
            </div>
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <a
            href="/"
            className="text-sm text-muted-foreground hover:text-golden transition-colors"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}
