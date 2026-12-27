
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        specialization: {
            type: String,
            required: true,
            trim: true
        },

        qualification: {
            type: String,
            required: true,
            trim: true
        },

        experience: {
            type: Number,
            required: true,
            min: 0
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            trim: true,
            lowercase: true
        },

        availableDays: {
            type: [{
                type: String,
                enum: [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday"
                ]
            }],
            default: [],
            validate: {
                validator: function (days) {
                    return new Set(days).size === days.length;
                },
                message: "Available days cannot contain duplicates."
            }
        },

        consultationFee: {
            type: Number,
            required: true,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

// Each Doctor login account can link to only one Doctor record
doctorSchema.index(
    { userId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            userId: { $type: "objectId" }
        }
    }
);

module.exports = mongoose.model("Doctor", doctorSchema);
