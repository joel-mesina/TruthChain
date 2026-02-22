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
        perceptualHash: {
            type: String
        },
        contentStatus: {
            type: String,
            enum: ["Original", "Original with enhancements", "Masked/Morphed/Fake", "Duplicate of Original", "Screenshot of Original"],
            default: "Original"
        },
        modificationType: {
            type: [String],
            default: []
        },
        deviceInfo: {
            camera: String,
            device: String,
            software: String
        },
        verificationConfidence: {
            original: { type: Number, default: 0 },
            duplicate: { type: Number, default: 0 },
            edited: { type: Number, default: 0 }
        },
        originalReference: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Evidence"
        },
        isAIModified: {
            type: Boolean,
            default: false
        },
        aiConfidence: {
            type: Number,
            default: 0
        },
        aiReasons: {
            type: [String],
            default: []
        },
        isOriginalLocked: {
            type: Boolean,
            default: false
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