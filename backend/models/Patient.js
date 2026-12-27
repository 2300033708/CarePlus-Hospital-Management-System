
const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        age: {
            type: Number,
            required: true
        },

        gender: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        email: {
            type: String,
            lowercase: true,
            trim: true
        },

        address: {
            type: String
        },

        disease: {
            type: String
        },

        // Added only when a patient account is linked
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    },
    {
        timestamps: true
    }
);

// Each login account can be linked to only one patient record.
// Unlinked patient records do not need a userId value.
patientSchema.index(
    { userId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            userId: { $type: "objectId" }
        }
    }
);

module.exports = mongoose.model("Patient", patientSchema);
