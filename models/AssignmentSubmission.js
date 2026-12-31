
const mongoose = require("mongoose");

const assignmentSubmissionSchema = new mongoose.Schema({

    studentEmail: {
        type: String,
        required: true
    },

    courseTitle: {
        type: String,
        required: true
    },

    answers: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },

    score: {
        type: Number,
        required: true,
        default: 0
    },

    totalMarks: {
        type: Number,
        default: 10
    },

    percentage: {
        type: Number,
        default: 0
    },

    feedback: {
        type: [String],
        default: []
    },

    // Assignment review status
    status: {
        type: String,
        enum: ["Pending Review", "Graded"],
        default: "Graded"
    },

    // Teacher information
    reviewedBy: {
        type: String,
        default: ""
    },

    reviewedAt: {
        type: Date,
        default: null
    },

    submittedAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model(
    "AssignmentSubmission",
    assignmentSubmissionSchema
);
