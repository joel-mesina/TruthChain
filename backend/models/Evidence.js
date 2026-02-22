const mongoose = require("mongoose");

const ApprovalSchema = new mongoose.Schema(
    {
        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        role: {
            type: String,
            required: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    { _id: false }
);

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

        status: {
            type: String,
            enum: ["draft", "submitted", "approved", "rejected"],
            default: "draft"
        },

        isLocked: {
            type: Boolean,
            default: false
        },

        requiredApprovals: {
            type: Number,
            default: 2
        },

        approvals: {
            type: [ApprovalSchema],
            default: []
        },

        rejectionReason: {
            type: String
        },

        finalizedAt: {
            type: Date
        },

        blockchainHash: {
            type: String
        },

        blockchainTxHash: {
            type: String
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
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