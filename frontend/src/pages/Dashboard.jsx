import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AuthContext } from "../context/AuthContext";
import API from "../api/api";

function Dashboard() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [evidences, setEvidences] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);

    useEffect(() => {
        fetchEvidences();
    }, []);

    const fetchEvidences = async () => {
        const { data } = await API.get("/evidence");
        setEvidences(data.evidences);
    };

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const handleUpload = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", description);
        formData.append("file", file);

        await API.post("/evidence/upload", formData);
        setTitle("");
        setDescription("");
        setFile(null);
        fetchEvidences();
    };

    const handleApprove = async (id) => {
        await API.post(`/evidence/${id}/approve`);
        fetchEvidences();
    };

    const handleReject = async (id) => {
        const reason = prompt("Enter rejection reason:");
        await API.post(`/evidence/${id}/reject`, { reason });
        fetchEvidences();
    };

    if (!user) return null;

    return (
        <div className="min-h-screen flex bg-primary text-light">

            {/* Sidebar */}
            <div className="w-64 bg-dark p-6 shadow-soft">
                <h2 className="text-2xl font-bold mb-8">TruthChain</h2>

                <div className="space-y-4">
                    <div className="text-sm text-gray-400">
                        Logged in as
                    </div>
                    <div className="font-semibold">
                        {user.name}
                    </div>
                    <div className="bg-accent text-white px-3 py-1 rounded-full text-xs w-fit">
                        {user.role.toUpperCase()}
                    </div>

                    <button
                        onClick={handleLogout}
                        className="mt-6 bg-deep hover:bg-accent w-full py-2 rounded-lg transition"
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8">

                <motion.h1
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-3xl font-bold mb-8"
                >
                    Dashboard
                </motion.h1>

                {/* Upload Section */}
                {(user.role === "admin" || user.role === "officer" || user.role === "user") && (
                    <form onSubmit={handleUpload} className="bg-dark/70 p-6 rounded-2xl shadow-soft mb-8 space-y-4">
                        <h3 className="text-xl font-semibold mb-4">Upload Evidence</h3>

                        <input
                            type="text"
                            placeholder="Title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />

                        <textarea
                            placeholder="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                        />

                        <input
                            type="file"
                            onChange={(e) => setFile(e.target.files[0])}
                            required
                        />

                        <button className="bg-deep hover:bg-accent px-6 py-2 rounded-xl shadow-glow">
                            Upload
                        </button>
                    </form>
                )}

                {/* Evidence List */}
                <div className="grid md:grid-cols-2 gap-6">
                    {evidences.map((ev) => (
                        <motion.div
                            key={ev._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-dark/60 p-6 rounded-2xl shadow-soft backdrop-blur-sm"
                        >
                            <h3 className="text-lg font-semibold mb-2">{ev.title}</h3>

                            <p className="text-sm text-gray-400 mb-3">
                                Status:{" "}
                                <span className="text-accent font-semibold">
                                    {ev.status}
                                </span>
                            </p>

                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={() =>
                                        window.open(
                                            `http://localhost:5000/${ev.fileUrl}`,
                                            "_blank"
                                        )
                                    }
                                    className="bg-deep px-3 py-1 rounded"
                                >
                                    Download
                                </button>

                                <button
                                    onClick={() =>
                                        API.get(`/evidence/${ev._id}/report`, {
                                            responseType: "blob",
                                        }).then((res) => {
                                            const url = window.URL.createObjectURL(
                                                new Blob([res.data])
                                            );
                                            const link = document.createElement("a");
                                            link.href = url;
                                            link.download = "TruthChain_Report.pdf";
                                            link.click();
                                        })
                                    }
                                    className="bg-accent px-3 py-1 rounded"
                                >
                                    Report
                                </button>

                                {user.role === "officer" && ev.status === "submitted" && (
                                    <>
                                        <button
                                            onClick={() => handleApprove(ev._id)}
                                            className="bg-green-600 px-3 py-1 rounded"
                                        >
                                            Approve
                                        </button>

                                        <button
                                            onClick={() => handleReject(ev._id)}
                                            className="bg-red-600 px-3 py-1 rounded"
                                        >
                                            Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;