"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";

const FIELD =
    "mt-2 min-h-12 w-full border border-mk-muted bg-white px-4 py-3 text-base text-mk-navy placeholder:text-mk-muted hover:border-mk-navy";

export default function LoginClient() {
    const router = useRouter();
    const search = useSearchParams();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const res = await axios.post(
                "/api/auth/admin-login",
                { email, password },
                { headers: { "Content-Type": "application/json" } }
            );

            if (!res?.data?.success) {
                setError(res?.data?.message || "Login failed");
                return;
            }

            const next = search.get("next") || "/admin/insights";
            router.replace(next);
            router.refresh();
        } catch (err: unknown) {
            const msg = axios.isAxiosError(err)
                ? err.response?.data?.message || err.message || "Something went wrong"
                : "Something went wrong";
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="mk-site grid min-h-screen place-items-center bg-mk-field px-4 py-16 text-mk-navy">
            <div className="mk-paper w-full max-w-md">
                <Image src="/logo.png" alt="MK Fraud Insights" width={180} height={52} className="h-10 w-auto" priority />
                <p className="mk-label mt-10">Admin Login</p>
                <h1 className="mk-heading mt-1">Sign in</h1>
                <p className="mt-3 text-base leading-relaxed text-mk-muted">Access is restricted to administrators.</p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                    {error ? (
                        <p role="alert" className="border-l-4 border-mk-danger py-1 pl-4 text-base">{error}</p>
                    ) : null}
                    <div>
                        <label htmlFor="email" className="block text-base font-medium">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@yourdomain.com"
                            required
                            autoComplete="email"
                            className={FIELD}
                        />
                    </div>
                    <div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="password" className="block text-base font-medium">Password</label>
                            <button
                                type="button"
                                onClick={() => setShowPassword((s) => !s)}
                                className="mk-link"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            autoComplete="current-password"
                            className={FIELD}
                        />
                    </div>
                    <button type="submit" disabled={loading} className="mk-action w-full disabled:opacity-60">
                        {loading ? "Signing in..." : "Sign in"}
                    </button>
                </form>
                <div className="mt-8 border-t border-mk-rule pt-4 text-sm leading-relaxed text-mk-muted">
                    <p>MK Fraud Insights is a trading name of Stonda (Pty) Ltd.</p>
                    <Link href="/" className="mk-link">Back to site</Link>
                </div>
            </div>
        </main>
    );
}
