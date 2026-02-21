const mongoose = require("mongoose");

const EvidenceSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },
        description: {
            type: String
        },
        fileUrl: {
            type: String,
            required: true
        },
        fileType: {
            type: String
        },
        fileHash: {
            type: String,
            required: true
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        custodyLogs: [
            {
                action: String,
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User"
                },
                timestamp: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("Evidence", EvidenceSchema);