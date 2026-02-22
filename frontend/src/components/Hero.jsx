import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function Hero() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-heroGradient px-6">

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-center max-w-4xl"
            >
                <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                    TruthChain
                    <span className="block text-accent mt-2">
                        Digital Evidence Governance Platform
                    </span>
                </h1>

                <p className="text-lg md:text-xl text-gray-300 mb-10">
                    Secure. Verified. Multi-Signature Approved.
                    A Tamper-Resistant Digital Vault for Legal & Law Enforcement Evidence.
                </p>

                <div className="flex justify-center gap-6 flex-wrap">
                    <Link to="/login">
                        <button className="bg-deep hover:bg-accent px-8 py-3 rounded-full shadow-glow hover:scale-105 transition duration-300">
                            Login
                        </button>
                    </Link>

                    <Link to="/register">
                        <button className="bg-deep hover:bg-accent px-8 py-3 rounded-full shadow-glow hover:scale-105 transition duration-300">
                            Register
                        </button>
                    </Link>
                </div>

                <div className="mt-16 text-sm text-gray-400">
                    Done By Fleming Roshan
                </div>
            </motion.div>
        </div>
    );
}