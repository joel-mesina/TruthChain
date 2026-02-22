import { useEffect, useState } from "react";
import API from "../api/api";

function Dashboard() {
    const [user, setUser] = useState(null);
    const [evidences, setEvidences] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        if (storedUser) {
            setUser(storedUser);
            fetchEvidences();
        }
    }, []);

    const fetchEvidences = async () => {
        try {
            const { data } = await API.get("/evidence");
            setEvidences(data.evidences);
        } catch (error) {
            console.log(error);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.reload();
    };

    const handleDelete = async (id) => {
        try {
            await API.delete(`/evidence/${id}`);
            fetchEvidences();
        } catch (error) {
            alert(error.response?.data?.message);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();

        if (!file) {
            alert("Please select a file");
            return;
        }

        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", description);
        formData.append("file", file);

        try {
            await API.post("/evidence/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            alert("Evidence uploaded successfully!");
            setTitle("");
            setDescription("");
            setFile(null);
            fetchEvidences();
        } catch (error) {
            alert(error.response?.data?.message);
        }
    };

    /* ✅ FIXED DOWNLOAD FUNCTION */
    const handleDownload = async (id) => {
        try {
            const response = await API.get(`/evidence/${id}/download`, {
                responseType: "blob",
            });

            const disposition = response.headers["content-disposition"];
            let filename = "file";

            if (disposition && disposition.includes("filename=")) {
                filename = disposition.split("filename=")[1].replace(/"/g, "");
            }

            const contentType = response.headers["content-type"] || "application/octet-stream";
            const blob = new Blob([response.data], { type: contentType });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            alert("Download failed");
        }
    };

    /* ✅ FIXED REPORT FUNCTION */
    const handleReport = async (id) => {
        try {
            const response = await API.get(`/evidence/${id}/report`, {
                responseType: "blob",
            });

            const disposition = response.headers["content-disposition"];
            let filename = "TruthChain_Report.pdf";

            if (disposition && disposition.includes("filename=")) {
                filename = disposition.split("filename=")[1].replace(/"/g, "");
            }

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            alert("Report generation failed");
        }
    };

    if (!user) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-white p-6">

            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold">TruthChain Dashboard</h1>
                    <p className="text-gray-400">Welcome, {user.name}</p>
                </div>

                <div className="flex items-center gap-4">
                    <span className="bg-green-600 px-4 py-2 rounded-full text-sm font-semibold">
                        {user.role.toUpperCase()}
                    </span>

                    <button
                        onClick={handleLogout}
                        className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Upload Section */}
            {(user.role === "admin" || user.role === "officer") && (
                <div className="bg-gray-800 p-6 rounded-xl shadow mb-8">
                    <h2 className="text-xl font-semibold mb-4">
                        Upload Evidence
                    </h2>

                    <form onSubmit={handleUpload} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Title"
                            className="w-full p-3 rounded bg-gray-700 text-white"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />

                        <textarea
                            placeholder="Description"
                            className="w-full p-3 rounded bg-gray-700 text-white"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />

                        <input
                            type="file"
                            className="w-full p-3 rounded bg-gray-700 text-white"
                            onChange={(e) => setFile(e.target.files[0])}
                        />

                        <button
                            type="submit"
                            className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded"
                        >
                            Upload
                        </button>
                    </form>
                </div>
            )}

            {/* Evidence Table */}
            <div className="bg-gray-800 p-6 rounded-xl shadow">
                <h2 className="text-xl font-semibold mb-4">
                    Evidence Records
                </h2>

                {evidences.length === 0 ? (
                    <p className="text-gray-400">No evidence uploaded yet.</p>
                ) : (
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-700">
                                <th className="p-2">Title</th>
                                <th className="p-2">Uploader</th>
                                <th className="p-2">Created</th>
                                <th className="p-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {evidences.map((ev) => (
                                <tr key={ev._id} className="border-b border-gray-700">
                                    <td className="p-2">{ev.title}</td>
                                    <td className="p-2">{ev.uploadedBy?.name}</td>
                                    <td className="p-2">
                                        {new Date(ev.createdAt).toLocaleString()}
                                    </td>
                                    <td className="p-2 flex gap-2">

                                        <button
                                            onClick={() => handleDownload(ev._id)}
                                            className="bg-blue-500 px-3 py-1 rounded text-sm"
                                        >
                                            Download
                                        </button>

                                        <button
                                            onClick={() => handleReport(ev._id)}
                                            className="bg-purple-500 px-3 py-1 rounded text-sm"
                                        >
                                            Report
                                        </button>

                                        {user.role === "admin" && (
                                            <button
                                                onClick={() => handleDelete(ev._id)}
                                                className="bg-red-500 px-3 py-1 rounded text-sm"
                                            >
                                                Delete
                                            </button>
                                        )}

                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default Dashboard;