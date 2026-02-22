const express = require("express");
const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

const Evidence = require("../models/Evidence");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

/* ==========================
   STORAGE CONFIG
========================== */
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    },
});

const upload = multer({ storage });

/* ==========================
   UPLOAD (Public + Officers + Admin)
========================== */
router.post(
    "/upload",
    authMiddleware,
    upload.single("file"),
    async (req, res) => {
        try {
            const { title, description } = req.body;

            if (!req.file)
                return res.status(400).json({ message: "File required" });

            const fileBuffer = fs.readFileSync(req.file.path);

            const hash = crypto
                .createHash("sha256")
                .update(fileBuffer)
                .digest("hex");

            const evidence = await Evidence.create({
                title,
                description,
                fileUrl: req.file.path,
                fileType: req.file.mimetype,
                fileHash: hash,
                uploadedBy: req.user.id,
                status: "draft",
                custodyLogs: [
                    {
                        action: "Uploaded",
                        user: req.user.id,
                    },
                ],
            });

            res.status(201).json({ message: "Uploaded", evidence });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

/* ==========================
   GET ALL (Lawyers see only approved)
========================== */
router.get(
    "/",
    authMiddleware,
    async (req, res) => {
        try {
            let evidences;

            if (req.user.role === "lawyer") {
                evidences = await Evidence.find({ status: "approved" });
            } else {
                evidences = await Evidence.find();
            }

            res.json({ evidences });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

/* ==========================
   SUBMIT FOR REVIEW (Officer Only)
========================== */
router.post(
    "/:id/submit",
    authMiddleware,
    roleMiddleware(["officer"]),
    async (req, res) => {
        try {
            const evidence = await Evidence.findById(req.params.id);

            if (!evidence)
                return res.status(404).json({ message: "Evidence not found" });

            if (evidence.isLocked)
                return res.status(400).json({ message: "Evidence locked" });

            evidence.status = "submitted";

            evidence.custodyLogs.push({
                action: "Submitted for Officer Review",
                user: req.user.id
            });

            await evidence.save();

            res.json({ message: "Submitted successfully" });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

/* ==========================
   OFFICER APPROVE (Multi-Signature)
========================== */
router.post(
    "/:id/approve",
    authMiddleware,
    roleMiddleware(["officer"]),
    async (req, res) => {
        try {
            const evidence = await Evidence.findById(req.params.id);

            if (!evidence)
                return res.status(404).json({ message: "Evidence not found" });

            if (evidence.status !== "submitted")
                return res.status(400).json({ message: "Not in submitted state" });

            // Prevent duplicate approval
            const alreadyApproved = evidence.approvals.some(
                (a) => a.approvedBy.toString() === req.user.id
            );

            if (alreadyApproved)
                return res.status(400).json({ message: "Already approved" });

            evidence.approvals.push({
                approvedBy: req.user.id,
                role: "officer"
            });

            evidence.custodyLogs.push({
                action: "Approved by Officer",
                user: req.user.id
            });

            // Check if required approvals reached
            if (evidence.approvals.length >= evidence.requiredApprovals) {
                evidence.status = "approved";
                evidence.isLocked = true;
                evidence.finalizedAt = new Date();

                // Mock Blockchain Trigger
                evidence.blockchainHash = "BLOCKCHAIN_" + evidence.fileHash;
                evidence.blockchainTxHash = "TX_" + Date.now();

                evidence.custodyLogs.push({
                    action: "Finalized & Locked (Multi-Officer Approved)",
                    user: req.user.id
                });
            }

            await evidence.save();

            res.json({ message: "Approval recorded", evidence });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

/* ==========================
   OFFICER REJECT
========================== */
router.post(
    "/:id/reject",
    authMiddleware,
    roleMiddleware(["officer"]),
    async (req, res) => {
        try {
            const { reason } = req.body;

            const evidence = await Evidence.findById(req.params.id);

            if (!evidence)
                return res.status(404).json({ message: "Not found" });

            evidence.status = "rejected";
            evidence.rejectionReason = reason || "No reason provided";

            evidence.custodyLogs.push({
                action: "Rejected by Officer",
                user: req.user.id
            });

            await evidence.save();

            res.json({ message: "Evidence rejected" });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

/* ==========================
   DOWNLOAD
========================== */
router.get(
    "/:id/download",
    authMiddleware,
    roleMiddleware(["admin", "officer", "lawyer"]),
    async (req, res) => {
        try {
            const evidence = await Evidence.findById(req.params.id);

            if (!evidence)
                return res.status(404).json({ message: "Evidence not found" });

            const filePath = path.join(__dirname, "..", evidence.fileUrl);

            evidence.custodyLogs.push({
                action: "Downloaded",
                user: req.user.id
            });

            await evidence.save();

            res.sendFile(filePath);

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

/* ==========================
   DELETE (Admin Only, If Not Locked)
========================== */
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    async (req, res) => {
        try {
            const evidence = await Evidence.findById(req.params.id);

            if (!evidence)
                return res.status(404).json({ message: "Evidence not found" });

            if (evidence.isLocked)
                return res.status(400).json({
                    message: "Locked evidence cannot be deleted"
                });

            const filePath = path.join(__dirname, "..", evidence.fileUrl);

            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            await evidence.deleteOne();

            res.json({ message: "Evidence deleted successfully" });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

module.exports = router;