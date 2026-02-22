import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AuthContext } from "../context/AuthContext";
import API from "../api/api";

function Login() {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const { data } = await API.post("/auth/login", {
                email,
                password,
            });

            login(data);
            navigate("/dashboard");

        } catch (error) {
            alert(error.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-primary px-4">

            <motion.form
                onSubmit={handleLogin}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="bg-dark/70 backdrop-blur-md p-8 rounded-2xl shadow-soft w-full max-w-md"
            >
                <h2 className="text-3xl font-bold text-center mb-8">
                    TruthChain Login
                </h2>

                <input
                    type="email"
                    placeholder="Email"
                    className="w-full mb-4"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                {/* Password with Toggle */}
                <div className="relative mb-4">
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        className="w-full pr-12"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <span
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-3 cursor-pointer text-accent text-sm"
                    >
                        {showPassword ? "Hide" : "Show"}
                    </span>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-deep hover:bg-accent py-3 rounded-xl shadow-glow font-semibold transition-all duration-300"
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

                {/* Register */}
                <p className="text-center text-sm text-gray-400 mt-6">
                    Don’t have an account?{" "}
                    <span
                        onClick={() => navigate("/register")}
                        className="text-accent cursor-pointer hover:underline"
                    >
                        Register
                    </span>
                </p>

                {/* Forgot Password */}
                <p className="text-center text-sm text-gray-400 mt-3">
                    <span
                        onClick={() => navigate("/forgot-password")}
                        className="text-accent cursor-pointer hover:underline"
                    >
                        Forgot Password?
                    </span>
                </p>

            </motion.form>
        </div>
    );
}

export default Login;