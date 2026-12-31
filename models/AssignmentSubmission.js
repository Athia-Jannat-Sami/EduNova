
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
        required: true
    },

    totalMarks: {
        type: Number,
        default: 10
    },

    percentage: {
        type: Number
    },

    feedback: {
        type: [String],
        default: []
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
