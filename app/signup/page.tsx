"use client";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useRouter } from "next/navigation";

export default function SignupPage() {
    const { signup, loading } = useAuth();
    const router = useRouter();
    const [data, setData] = useState({
        name: "",
        phone: "",
        address: "",
        email: "",
        password: "",
    });

    const handleSubmit = async () => {
        if (!data.name || !data.email || !data.password) return;
        console.log("Submitting signup data:", data);
        const result = await signup(data);
        console.log("Signup result:", result);
        router.push("/login");
    };

    return (
        <div className="h-screen flex items-center justify-center bg-[#0d1117]">
            <div className="w-full max-w-md bg-gray-900 border border-gray-700 p-6 rounded-xl">
                <h2 className="text-2xl font-semibold mb-4 text-center">Create Account</h2>

                <input
                    className="w-full mb-3 p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none"
                    placeholder="Name"
                    value={data.name}
                    onChange={(e) => setData({ ...data, name: e.target.value })}
                />

                <input
                    className="w-full mb-3 p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none"
                    placeholder="Phone"
                    value={data.phone}
                    onChange={(e) => setData({ ...data, phone: e.target.value })}
                />


                <input
                    className="w-full mb-3 p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none"
                    placeholder="Address"
                    value={data.address}
                    onChange={(e) => setData({ ...data, address: e.target.value })}
                />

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
                    className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded"
                >
                    {loading ? "Creating..." : "Signup"}
                </button>

                <p className="text-sm text-gray-400 mt-3 text-center">
                    Already have an account?{" "}
                    <a href="/login" className="text-blue-400 underline">
                        Login
                    </a>
                </p>
            </div>
        </div>
    );
}
