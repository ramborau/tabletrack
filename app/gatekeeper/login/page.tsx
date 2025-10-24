"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Shield, Mail, Lock, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function GatekeeperLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("gatekeeper@noelclub.com");
  const [password, setPassword] = useState("Ramborau46**");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // TEMPORARY: Auto-redirect to dashboard (auth bypassed)
  useEffect(() => {
    router.push("/gatekeeper/dashboard");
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
        setError(authError.message || "Invalid email or password");
        setIsLoading(false);
        return;
      }

      // Redirect to gatekeeper dashboard - role check will happen there
      router.push("/gatekeeper/dashboard");
    } catch (err) {
      setError("An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-bg p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-block rounded-full bg-golden/10 p-4">
            <Shield className="h-12 w-12 text-golden" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Gatekeeper Portal</h1>
          <p className="mt-2 text-muted-foreground">
            Sign in to manage guest check-ins
          </p>
        </div>

        <div className="rounded-2xl border border-golden/30 bg-dark-surface p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-foreground">Email Address</Label>
              <div className="relative mt-2">
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 bg-dark-bg pl-12 border-golden focus:border-golden"
                  required
                  disabled={isLoading}
                />
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-golden" />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-foreground">Password</Label>
              <div className="relative mt-2">
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 bg-dark-bg pl-12 border-golden focus:border-golden"
                  required
                  disabled={isLoading}
                />
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-golden" />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/50 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div className="rounded-lg bg-golden/5 border border-golden/30 p-3 text-sm text-muted-foreground">
              <p className="font-semibold text-golden">Demo Credentials:</p>
              <p className="mt-1">Email: gatekeeper@noelclub.com</p>
              <p>Password: Ramborau46**</p>
            </div>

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
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
            <a href="/admin/login" className="text-golden hover:underline">
              Admin Login
            </a>
          </div>
        </div>

        <div className="mt-6 text-center">
          <a href="/" className="text-sm text-muted-foreground hover:text-golden">
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}
