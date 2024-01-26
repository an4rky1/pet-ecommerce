'use client';

import { useState } from 'react';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

interface HealthStatus {
  status: string;
  info?: Record<string, unknown>;
}

interface UserInfo {
  id: string;
  email: string;
  name: string;
}

interface UsersList {
  users: UserInfo[];
  total: number;
  page: number;
  limit: number;
}

export default function Dashboard() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [users, setUsers] = useState<UsersList | null>(null);
  const [loginResult, setLoginResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  const checkHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL.replace('/api', '')}/health`);
      const data = await res.json();
      setHealth(data);
    } catch (e) {
      setError(`Health check failed: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/users`);
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      setError(`Failed to fetch users: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Login failed');
      setLoginResult(data);
    } catch (e) {
      setError(`Login failed: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  const cardClass = 'bg-white rounded-lg shadow p-6';

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">SaaS Platform Dashboard</h1>
          <Link href="/login" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
            Login / Register
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className={cardClass}>
            <h2 className="text-xl font-semibold mb-4">Health Check</h2>
            <button
              onClick={checkHealth}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Check Health'}
            </button>
            {health && (
              <div className="mt-4 p-3 bg-green-50 rounded">
                <p className="font-medium">Status: <span className="text-green-700">{health.status}</span></p>
              </div>
            )}
          </div>

          <div className={cardClass}>
            <h2 className="text-xl font-semibold mb-4">Users</h2>
            <button
              onClick={fetchUsers}
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Fetch Users'}
            </button>
            {users && (
              <div className="mt-4">
                <p className="text-sm text-gray-600">Total: {users.total}</p>
                {users.users.length === 0 ? (
                  <p className="text-gray-500 mt-2">No users yet</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {users.users.map((u, i) => (
                      <li key={i} className="p-2 bg-gray-50 rounded">{u.name} ({u.email})</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={cardClass}>
          <h2 className="text-xl font-semibold mb-4">Auth — Login</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                placeholder="test@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                placeholder="Min 8 characters"
                required
                minLength={8}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 text-white py-2 px-4 rounded hover:bg-purple-700 disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          {loginResult && (
            <div className="mt-4 p-3 bg-green-50 rounded">
              <pre className="text-sm overflow-auto">{JSON.stringify(loginResult, null, 2)}</pre>
            </div>
          )}
        </div>

        <div className={`mt-6 ${cardClass}`}>
          <h2 className="text-xl font-semibold mb-2">API Endpoints</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm font-mono">
            <p><span className="text-green-600">GET</span>  /api</p>
            <p><span className="text-green-600">GET</span>  /api/version</p>
            <p><span className="text-green-600">GET</span>  /health</p>
            <p><span className="text-green-600">GET</span>  /api/users</p>
            <p><span className="text-blue-600">POST</span> /api/auth/login</p>
            <p><span className="text-blue-600">POST</span> /api/auth/register</p>
            <p><span className="text-purple-600">POST</span> /api/auth/refresh</p>
            <p><span className="text-purple-600">POST</span> /api/auth/logout</p>
          </div>
        </div>
      </div>
    </div>
  );
}
