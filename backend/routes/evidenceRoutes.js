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
   UPLOAD
========================== */
router.post(
    "/upload",
    authMiddleware,
    roleMiddleware(["admin", "officer"]),
    upload.single("file"),
    async (req, res) => {
        try {
            const { title, description } = req.body;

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
                custodyLogs: [
                    {
                        action: "Uploaded",
                        user: req.user.id,
                        timestamp: new Date(),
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
   GET ALL
========================== */
router.get(
    "/",
    authMiddleware,
    roleMiddleware(["admin", "officer", "lawyer"]),
    async (req, res) => {
        const evidences = await Evidence.find()
            .populate("uploadedBy", "name role")
            .populate("custodyLogs.user", "name role");

        res.json({ evidences });
    }
);

/* ==========================
   DOWNLOAD (PROPER FORMAT FIX)
========================== */
router.get(
    "/:id/download",
    authMiddleware,
    roleMiddleware(["admin", "officer", "lawyer"]),
    async (req, res) => {
        try {
            const evidence = await Evidence.findById(req.params.id);

            if (!evidence) {
                return res.status(404).json({ message: "Evidence not found" });
            }

            evidence.custodyLogs.push({
                action: "Downloaded",
                user: req.user.id,
                timestamp: new Date(),
            });

            await evidence.save();

            // Proper absolute path fix
            const filePath = path.join(__dirname, "..", evidence.fileUrl);

            // Let Express auto-handle MIME & extension
            res.sendFile(filePath);

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

/* ==========================
   REPORT
========================== */
router.get(
    "/:id/report",
    authMiddleware,
    roleMiddleware(["admin", "officer", "lawyer"]),
    async (req, res) => {
        const evidence = await Evidence.findById(req.params.id)
            .populate("uploadedBy", "name role")
            .populate("custodyLogs.user", "name role");

        const doc = new PDFDocument();
        const filename = `TruthChain_Report_${evidence._id}.pdf`;

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

        doc.pipe(res);

        doc.fontSize(18).text("TRUTHCHAIN COURT REPORT", { align: "center" });
        doc.moveDown();

        doc.text(`Evidence ID: ${evidence._id}`);
        doc.text(`Title: ${evidence.title}`);
        doc.text(`Description: ${evidence.description}`);
        doc.moveDown();

        doc.text("File Hash:");
        doc.fontSize(10).text(evidence.fileHash);
        doc.moveDown();

        doc.text("Chain of Custody:");
        evidence.custodyLogs.forEach((log, index) => {
            doc.text(
                `${index + 1}. ${log.action} - ${log.user?.name} - ${log.timestamp}`
            );
        });

        doc.end();
    }
);

/* ==========================
   DELETE
========================== */
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware(["admin"]),
    async (req, res) => {
        try {
            const evidence = await Evidence.findById(req.params.id);

            if (!evidence) {
                return res.status(404).json({ message: "Evidence not found" });
            }

            const filePath = path.join(__dirname, "..", evidence.fileUrl);

            // Check if file exists before deleting
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            } else {
                console.log("File already deleted from uploads folder.");
            }

            await evidence.deleteOne();

            res.json({ message: "Evidence deleted successfully" });

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

module.exports = router;