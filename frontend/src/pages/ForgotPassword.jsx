import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import API from "../api/api";

function ForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSendOTP = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            await API.post("/auth/forgot-password", { email });

            alert("OTP sent to your email!");
            navigate("/reset-password", { state: { email } });

        } catch (error) {
            alert(error.response?.data?.message || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-primary px-4">

            <motion.form
                onSubmit={handleSendOTP}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="bg-dark/70 backdrop-blur-md p-8 rounded-2xl shadow-soft w-full max-w-md"
            >
                <h2 className="text-3xl font-bold text-center mb-6">
                    Forgot Password
                </h2>

                <p className="text-gray-400 text-sm mb-6 text-center">
                    Enter your registered email to receive an OTP.
                </p>

                <input
                    type="email"
                    placeholder="Registered Email"
                    className="w-full mb-6"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-deep hover:bg-accent py-3 rounded-xl shadow-glow font-semibold transition-all duration-300"
                >
                    {loading ? "Sending OTP..." : "Send OTP"}
                </button>

                <p className="text-center text-sm text-gray-400 mt-6">
                    <span
                        onClick={() => navigate("/login")}
                        className="text-accent cursor-pointer hover:underline"
                    >
                        Back to Login
                    </span>
                </p>

            </motion.form>
        </div>
    );
}

export default ForgotPassword;