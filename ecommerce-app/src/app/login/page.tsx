"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("That email and password combination doesn't match our records.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-24">
      <h1 className="font-display text-3xl mb-2">Log In</h1>
      <p className="text-muted mb-8">Welcome back to the darkroom.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="font-mono text-xs text-muted block mb-1.5">EMAIL</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-surface border border-border px-3 py-2.5 focus:outline-none focus:border-safelight"
          />
        </div>
        <div>
          <label className="font-mono text-xs text-muted block mb-1.5">PASSWORD</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-surface border border-border px-3 py-2.5 focus:outline-none focus:border-safelight"
          />
        </div>

        {error && <p className="text-filmred font-mono text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors disabled:opacity-50"
        >
          {loading ? "LOGGING IN…" : "LOG IN"}
        </button>
      </form>

      <p className="font-mono text-xs text-muted mt-6">
        No account yet?{" "}
        <Link href="/register" className="text-safelight hover:text-ink">
          Register
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
