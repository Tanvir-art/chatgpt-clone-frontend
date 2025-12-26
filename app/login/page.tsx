"use client";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const router = useRouter();

  const [data, setData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async () => {
    if (!data.email || !data.password) return;
    await login(data);
    router.push("/");
  };

  return (
    <div className="h-screen flex items-center justify-center bg-[#0d1117]">
      <div className="w-full max-w-md bg-gray-900 border border-gray-700 p-6 rounded-xl">
        <h2 className="text-2xl font-semibold mb-4 text-center">Login</h2>

        <input
          className="w-full mb-3 p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none"
          placeholder="Email"
          value={data.email}
          onChange={(e) => setData({ ...data, email: e.target.value })}
        />

        <input
          type="password"
          className="w-full mb-4 p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none"
          placeholder="Password"
          value={data.password}
          onChange={(e) => setData({ ...data, password: e.target.value })}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-[#155dfc] hover:bg-green-500 py-2 rounded"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-sm text-gray-400 mt-3 text-center">
          Don’t have an account?{" "}
          <a href="/signup" className="text-blue-400 underline">
            Signup
          </a>
        </p>
      </div>
    </div>
  );
}
