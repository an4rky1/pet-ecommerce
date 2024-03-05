'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

const OAUTH_PROVIDERS = [
  { name: 'google', label: 'Google', color: '#4285F4', icon: 'G' },
  { name: 'github', label: 'GitHub', color: '#333', icon: 'GH' },
  { name: 'telegram', label: 'Telegram', color: '#0088cc', icon: 'TG' },
];

function getOAuthUrl(provider: string): string {
  return `${API_URL}/auth/oauth/${provider}`;
}

function LoginContent() {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [oauthData, setOauthData] = useState<any>(null);

  // Handle OAuth success
  useEffect(() => {
    const successParam = searchParams.get('success');
    const provider = searchParams.get('provider');
    const email = searchParams.get('email');
    const name = searchParams.get('name');
    const errorParam = searchParams.get('error');

    if (successParam === 'oauth' && provider) {
      setSuccess('Logged in via ' + provider + '!');
      setOauthData({ provider, email, name });
    }
    if (errorParam) {
      setError('OAuth error: ' + errorParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    setOauthData(null);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : { email: form.email, password: form.password, name: form.name };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(
          data.message ??
            (mode === 'login' ? 'Login failed' : 'Registration failed'),
        );

      setOauthData(data);
      setSuccess(
        mode === 'login'
          ? 'Logged in successfully!'
          : 'Registered successfully!',
      );
      if (mode === 'register') {
        setMode('login');
        setForm({ email: form.email, password: '', name: '' });
      }
    } catch (e) {
      setError(`${e}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">SaaS Platform</h1>
          <p className="text-gray-600 mt-2">
            {mode === 'login'
              ? 'Sign in to your account'
              : 'Create a new account'}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          {/* Tabs */}
          <div className="flex border-b mb-6">
            <button
              onClick={() => {
                setMode('login');
                setError(null);
                setSuccess(null);
                setOauthData(null);
              }}
              className={`flex-1 py-2 text-center font-medium border-b-2 transition ${
                mode === 'login'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => {
                setMode('register');
                setError(null);
                setSuccess(null);
                setOauthData(null);
              }}
              className={`flex-1 py-2 text-center font-medium border-b-2 transition ${
                mode === 'register'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Register
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
              <p className="font-medium">{success}</p>
              {oauthData && (
                <div className="mt-2 text-sm">
                  <p>Provider: {oauthData.provider}</p>
                  {oauthData.email && <p>Email: {oauthData.email}</p>}
                  {oauthData.name && <p>Name: {oauthData.name}</p>}
                </div>
              )}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="John Doe"
                  required
                  minLength={2}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="test@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Min 8 characters"
                required
                minLength={8}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Login'
                  : 'Register'}
            </button>
          </form>

          {/* OAuth Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                or continue with
              </span>
            </div>
          </div>

          {/* OAuth Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {OAUTH_PROVIDERS.map((provider) => (
              <button
                key={provider.name}
                type="button"
                onClick={() =>
                  (window.location.href = getOAuthUrl(provider.name))
                }
                className="flex items-center justify-center py-2 px-3 border rounded hover:bg-gray-50 transition"
                style={{ borderColor: provider.color }}
              >
                <span
                  className="text-sm font-medium"
                  style={{ color: provider.color }}
                >
                  {provider.icon}
                </span>
              </button>
            ))}
          </div>

          {/* Link */}
          <p className="mt-6 text-center text-sm text-gray-600">
            {mode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}
            <button
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError(null);
                setSuccess(null);
                setOauthData(null);
              }}
              className="text-blue-600 hover:underline font-medium"
            >
              {mode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>
        </div>

        <p className="text-center mt-6">
          <Link href="/" className="text-gray-500 hover:text-gray-700 text-sm">
            ← Back to dashboard
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
