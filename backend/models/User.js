const mongoose = require("mongoose");

const VerificationRequestSchema = new mongoose.Schema({
    requestedRole: {
        type: String,
        enum: ["officer", "lawyer"],
        required: true
    },
    idProof: {
        type: String, // store file path later if uploading documents
        required: true
    },
    organization: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    reviewedAt: {
        type: Date
    }
}, { _id: false });

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        email: {
            type: String,
            required: true,
            unique: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["user", "officer", "lawyer", "admin"],
            default: "user"
        },

        isVerified: {
            type: Boolean,
            default: false
        },

        resetOTP: {
            type: String
        },

        otpExpiry: {
            type: Date
        },

        verificationRequest: {
            type: VerificationRequestSchema,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);