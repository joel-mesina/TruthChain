import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import API from "../api/api";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            return alert("Passwords do not match");
        }

        try {
            setLoading(true);

            await API.post("/auth/signup", {
                name: form.name,
                email: form.email,
                password: form.password
            });

            alert("Registration successful! Please login.");
            navigate("/login");

        } catch (error) {
            alert(error.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-primary px-4">
            <motion.form
                onSubmit={handleRegister}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="bg-dark/70 backdrop-blur-md p-8 rounded-2xl shadow-soft w-full max-w-md"
            >
                <h2 className="text-3xl font-bold text-center mb-8">
                    Create Account
                </h2>

                <input
                    type="text"
                    placeholder="Full Name"
                    className="w-full mb-4"
                    value={form.name}
                    onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                    }
                    required
                />

                <input
                    type="email"
                    placeholder="Email"
                    className="w-full mb-4"
                    value={form.email}
                    onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                    }
                    required
                />

                {/* Password Field */}
                <div className="relative mb-4">
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        className="w-full pr-12"
                        value={form.password}
                        onChange={(e) =>
                            setForm({ ...form, password: e.target.value })
                        }
                        required
                    />
                    <span
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-3 cursor-pointer text-accent text-sm"
                    >
                        {showPassword ? "Hide" : "Show"}
                    </span>
                </div>

                {/* Confirm Password */}
                <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Confirm Password"
                    className="w-full mb-6"
                    value={form.confirmPassword}
                    onChange={(e) =>
                        setForm({ ...form, confirmPassword: e.target.value })
                    }
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-deep hover:bg-accent py-3 rounded-xl shadow-glow font-semibold transition-all duration-300"
                >
                    {loading ? "Creating..." : "Register"}
                </button>

                <p className="text-center text-sm text-gray-400 mt-6">
                    Already have an account?{" "}
                    <span
                        onClick={() => navigate("/login")}
                        className="text-accent cursor-pointer hover:underline"
                    >
                        Login
                    </span>
                </p>
            </motion.form>
        </div>
    );
}

export default Register;