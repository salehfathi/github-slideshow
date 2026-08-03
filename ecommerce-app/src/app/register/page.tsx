"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong.");
      setLoading(false);
      return;
    }

    const signInRes = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);

    if (signInRes?.error) {
      router.push("/login");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-24">
      <h1 className="font-display text-3xl mb-2">Create Account</h1>
      <p className="text-muted mb-8">Takes about as long as loading a roll of film.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="font-mono text-xs text-muted block mb-1.5">NAME</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface border border-border px-3 py-2.5 focus:outline-none focus:border-safelight"
          />
        </div>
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
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-surface border border-border px-3 py-2.5 focus:outline-none focus:border-safelight"
          />
          <p className="font-mono text-[11px] text-muted mt-1">At least 6 characters.</p>
        </div>

        {error && <p className="text-filmred font-mono text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors disabled:opacity-50"
        >
          {loading ? "CREATING…" : "CREATE ACCOUNT"}
        </button>
      </form>

      <p className="font-mono text-xs text-muted mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-safelight hover:text-ink">
          Log in
        </Link>
      </p>
    </div>
  );
}
