require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const session = require("express-session");
const User = require("./models/User");
const Course = require("./models/Course");
const Enrollment = require("./models/Enrollment");
const AssignmentSubmission = require("./models/AssignmentSubmission");
const path = require("path");



const app = express();
const PORT = process.env.PORT || 3000;



// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅ MongoDB Connected Successfully");
    })
    .catch((err) => {
        console.log("❌ MongoDB Connection Error");
        console.error(err);
    });
// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000
    }
}));
// AUTHENTICATION MIDDLEWARE

// Check whether a user is logged in
function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please login first."
        });
    }

    next();
}

// Check whether the logged-in user is a Teacher
function requireTeacher(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please login first."
        });
    }



    if (req.session.user.role !== "Teacher") {
        return res.status(403).json({
            message: "Access denied. Teachers only."
        });
    }

    next();
}
// Check whether the logged-in user is a Student
function requireStudent(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please login first."
        });
    }

    if (req.session.user.role !== "Student") {
        return res.status(403).json({
            message: "Access denied. Students only."
        });
    }

    next();
}


// ===============================
// QUIZ QUESTION BANK (BACKEND)
// ===============================

const quizQuestions = [
    {
        id: "q1",
        question: 'What is the correct plural of "Child"?',
        options: {
            A: "Childs",
            B: "Children",
            C: "Childes",
            D: "Childrens"
        },
        correctAnswer: "B"
    },
    {
        id: "q2",
        question: "Which sentence is grammatically correct?",
        options: {
            A: "She go to school every day.",
            B: "She goes to school every day.",
            C: "She going to school every day.",
            D: "She gone to school every day."
        },
        correctAnswer: "B"
    },
    {
        id: "q3",
        question: 'What is the past tense of "Go"?',
        options: {
            A: "Goed",
            B: "Gone",
            C: "Went",
            D: "Going"
        },
        correctAnswer: "C"
    },
    {
        id: "q4",
        question: "Which word is a noun?",
        options: {
            A: "Beautiful",
            B: "Quickly",
            C: "Book",
            D: "Slowly"
        },
        correctAnswer: "C"
    },
    {
        id: "q5",
        question: 'Which word is a synonym of "Happy"?',
        options: {
            A: "Sad",
            B: "Angry",
            C: "Joyful",
            D: "Weak"
        },
        correctAnswer: "C"
    },
    {
        id: "q6",
        question: "Choose the correct article: ___ apple.",
        options: {
            A: "A",
            B: "An",
            C: "The",
            D: "No article"
        },
        correctAnswer: "B"
    },
    {
        id: "q7",
        question: "What is the opposite of 'Ancient'?",
        options: {
            A: "Old",
            B: "Historic",
            C: "Modern",
            D: "Past"
        },
        correctAnswer: "C"
    },
    {
        id: "q8",
        question: "Which one is a verb?",
        options: {
            A: "Happiness",
            B: "Beautiful",
            C: "Running",
            D: "Quickly"
        },
        correctAnswer: "C"
    },
    {
        id: "q9",
        question: "Choose the correct sentence.",
        options: {
            A: "They is playing.",
            B: "They are playing.",
            C: "They am playing.",
            D: "They be playing."
        },
        correctAnswer: "B"
    },
    {
        id: "q10",
        question: 'What is the synonym of "Begin"?',
        options: {
            A: "Stop",
            B: "Finish",
            C: "Start",
            D: "Close"
        },
        correctAnswer: "C"
    }
];

// ===============================
// GET QUIZ QUESTIONS
// ===============================

// QUIZ QUESTION BANKS
const quizQuestionBanks = {
    "English Grammar Mastery": quizQuestions,

    "Daily Use English": [
        {
            id: "q1",
            question: "How do you greet someone in the morning?",
            options: {
                A: "Good night",
                B: "Good morning",
                C: "Good evening",
                D: "Goodbye"
            },
            correctAnswer: "B"
        },
        {
            id: "q2",
            question: "What do you say when someone helps you?",
            options: {
                A: "Sorry",
                B: "Please",
                C: "Thank you",
                D: "Goodbye"
            },
            correctAnswer: "C"
        },
        {
            id: "q3",
            question: "Choose the correct response to 'How are you?'",
            options: {
                A: "I am fine, thank you.",
                B: "Good night.",
                C: "See you yesterday.",
                D: "My name are."
            },
            correctAnswer: "A"
        },
        {
            id: "q4",
            question: "What is the opposite of 'Please' in a polite refusal?",
            options: {
                A: "Yes",
                B: "No, thank you",
                C: "Welcome",
                D: "Hello"
            },
            correctAnswer: "B"
        },
        {
            id: "q5",
            question: "Which phrase asks for permission?",
            options: {
                A: "May I come in?",
                B: "I am leaving.",
                C: "See you later.",
                D: "I like it."
            },
            correctAnswer: "A"
        },
        {
            id: "q6",
            question: "What do you say when you do not hear someone clearly?",
            options: {
                A: "Never mind",
                B: "Could you repeat that, please?",
                C: "Good luck",
                D: "Congratulations"
            },
            correctAnswer: "B"
        },
        {
            id: "q7",
            question: "Choose the correct phrase for saying goodbye.",
            options: {
                A: "See you later",
                B: "Good morning",
                C: "How are you?",
                D: "Nice to meet you"
            },
            correctAnswer: "A"
        },
        {
            id: "q8",
            question: "Which phrase is used to apologize?",
            options: {
                A: "Thank you",
                B: "Excuse me",
                C: "I am sorry",
                D: "Well done"
            },
            correctAnswer: "C"
        },
        {
            id: "q9",
            question: "What is a polite way to make a request?",
            options: {
                A: "Give me that!",
                B: "Could you help me, please?",
                C: "You must do it.",
                D: "Go away."
            },
            correctAnswer: "B"
        },
        {
            id: "q10",
            question: "What does 'You're welcome' mean?",
            options: {
                A: "A response to thank you",
                B: "A greeting",
                C: "An apology",
                D: "A farewell"
            },
            correctAnswer: "A"
        }
    ],

    "IELTS Writing": [
        {
            id: "q1",
            question: "Which section is commonly included in an IELTS Writing Task 2 essay?",
            options: {
                A: "Introduction",
                B: "Listening script",
                C: "Speaking recording",
                D: "Answer sheet only"
            },
            correctAnswer: "A"
        },
        {
            id: "q2",
            question: "What should an introduction do?",
            options: {
                A: "Introduce the topic",
                B: "Repeat the conclusion",
                C: "List unrelated facts",
                D: "Give only examples"
            },
            correctAnswer: "A"
        },
        {
            id: "q3",
            question: "Which word is a formal alternative to 'kids'?",
            options: {
                A: "Guys",
                B: "Children",
                C: "Buddies",
                D: "Folks"
            },
            correctAnswer: "B"
        },
        {
            id: "q4",
            question: "What is a synonym of 'important'?",
            options: {
                A: "Significant",
                B: "Tiny",
                C: "Unclear",
                D: "Weak"
            },
            correctAnswer: "A"
        },
        {
            id: "q5",
            question: "What should each body paragraph mainly contain?",
            options: {
                A: "One clear main idea",
                B: "Only a title",
                C: "Unrelated sentences",
                D: "Only questions"
            },
            correctAnswer: "A"
        },
        {
            id: "q6",
            question: "Which linking word shows contrast?",
            options: {
                A: "Furthermore",
                B: "Moreover",
                C: "However",
                D: "Therefore"
            },
            correctAnswer: "C"
        },
        {
            id: "q7",
            question: "Which sentence is grammatically correct?",
            options: {
                A: "People is important.",
                B: "People are important.",
                C: "People am important.",
                D: "People be important."
            },
            correctAnswer: "B"
        },
        {
            id: "q8",
            question: "What is the purpose of a conclusion?",
            options: {
                A: "Introduce a new topic",
                B: "Summarize the main points",
                C: "Add unrelated examples",
                D: "Ask the reader's name"
            },
            correctAnswer: "B"
        },
        {
            id: "q9",
            question: "Which word is more suitable for formal writing?",
            options: {
                A: "A lot of",
                B: "Wanna",
                C: "Numerous",
                D: "Gonna"
            },
            correctAnswer: "C"
        },
        {
            id: "q10",
            question: "Why should you check your essay before submitting it?",
            options: {
                A: "To find grammar and spelling errors",
                B: "To make it longer only",
                C: "To remove all paragraphs",
                D: "To change the topic"
            },
            correctAnswer: "A"
        }
    ],

    "IELTS Speaking": [
        {
            id: "q1",
            question: "How many parts are there in the IELTS Speaking test?",
            options: {
                A: "Two",
                B: "Three",
                C: "Four",
                D: "Five"
            },
            correctAnswer: "B"
        },
        {
            id: "q2",
            question: "What happens in IELTS Speaking Part 1?",
            options: {
                A: "Personal questions",
                B: "A long lecture",
                C: "Essay writing",
                D: "Listening to a recording"
            },
            correctAnswer: "A"
        },
        {
            id: "q3",
            question: "What is IELTS Speaking Part 2 commonly called?",
            options: {
                A: "Reading test",
                B: "Cue card",
                C: "Grammar test",
                D: "Dictation"
            },
            correctAnswer: "B"
        },
        {
            id: "q4",
            question: "What should you do if you do not understand a question?",
            options: {
                A: "Ask politely for clarification",
                B: "Remain silent",
                C: "Change the topic",
                D: "Leave the room"
            },
            correctAnswer: "A"
        },
        {
            id: "q5",
            question: "Which response gives more detail?",
            options: {
                A: "Yes.",
                B: "No.",
                C: "Yes, because I enjoy learning new things.",
                D: "Maybe."
            },
            correctAnswer: "C"
        },
        {
            id: "q6",
            question: "What is fluency?",
            options: {
                A: "Speaking smoothly",
                B: "Writing quickly",
                C: "Reading silently",
                D: "Memorizing spelling"
            },
            correctAnswer: "A"
        },
        {
            id: "q7",
            question: "Which phrase is useful for expressing an opinion?",
            options: {
                A: "In my opinion",
                B: "Once upon a time",
                C: "At the bottom",
                D: "By the way only"
            },
            correctAnswer: "A"
        },
        {
            id: "q8",
            question: "What should you avoid in the speaking test?",
            options: {
                A: "Giving examples",
                B: "Answering naturally",
                C: "Memorizing every answer",
                D: "Explaining your ideas"
            },
            correctAnswer: "C"
        },
        {
            id: "q9",
            question: "What is pronunciation?",
            options: {
                A: "How words are spoken",
                B: "How words are written",
                C: "How words are counted",
                D: "How paragraphs are arranged"
            },
            correctAnswer: "A"
        },
        {
            id: "q10",
            question: "What is the best way to improve speaking?",
            options: {
                A: "Avoid speaking",
                B: "Practice speaking regularly",
                C: "Only memorize vocabulary",
                D: "Never listen to English"
            },
            correctAnswer: "B"
        }
    ],

    "IELTS Reading": [
        {
            id: "q1",
            question: "What is the main purpose of skimming?",
            options: {
                A: "To understand the general idea",
                B: "To count every word",
                C: "To check spelling",
                D: "To translate every sentence"
            },
            correctAnswer: "A"
        },
        {
            id: "q2",
            question: "What is scanning?",
            options: {
                A: "Reading every word slowly",
                B: "Searching for specific information",
                C: "Writing a summary",
                D: "Listening to a passage"
            },
            correctAnswer: "B"
        },
        {
            id: "q3",
            question: "What does a synonym mean?",
            options: {
                A: "A word with a similar meaning",
                B: "A word with an opposite meaning",
                C: "A punctuation mark",
                D: "A sentence"
            },
            correctAnswer: "A"
        },
        {
            id: "q4",
            question: "What does 'True' mean in a True/False/Not Given question?",
            options: {
                A: "The statement agrees with the passage",
                B: "The passage disagrees",
                C: "The information is missing",
                D: "The question is incomplete"
            },
            correctAnswer: "A"
        },
        {
            id: "q5",
            question: "What does 'Not Given' mean?",
            options: {
                A: "The statement is definitely false",
                B: "The passage does not provide the information",
                C: "The statement is true",
                D: "The answer is always option A"
            },
            correctAnswer: "B"
        },
        {
            id: "q6",
            question: "What should you read carefully in a question?",
            options: {
                A: "Only the first word",
                B: "Keywords and instructions",
                C: "Only the page number",
                D: "Nothing"
            },
            correctAnswer: "B"
        },
        {
            id: "q7",
            question: "What is the main idea of a passage?",
            options: {
                A: "Its central message",
                B: "Its longest word",
                C: "Its page number",
                D: "Its punctuation"
            },
            correctAnswer: "A"
        },
        {
            id: "q8",
            question: "Which skill helps you find a date quickly?",
            options: {
                A: "Skimming",
                B: "Scanning",
                C: "Speaking",
                D: "Writing"
            },
            correctAnswer: "B"
        },
        {
            id: "q9",
            question: "What is an antonym?",
            options: {
                A: "A similar word",
                B: "An opposite word",
                C: "A phrase",
                D: "A paragraph"
            },
            correctAnswer: "B"
        },
        {
            id: "q10",
            question: "What should you do after completing the reading questions?",
            options: {
                A: "Review your answers",
                B: "Ignore the instructions",
                C: "Change every answer",
                D: "Stop reading the questions"
            },
            correctAnswer: "A"
        }
    ],

    "IELTS Listening": [
        {
            id: "q1",
            question: "What is the main skill tested in IELTS Listening?",
            options: {
                A: "Understanding spoken English",
                B: "Writing essays",
                C: "Drawing pictures",
                D: "Reading novels"
            },
            correctAnswer: "A"
        },
        {
            id: "q2",
            question: "How many parts are in IELTS Listening?",
            options: {
                A: "Two",
                B: "Three",
                C: "Four",
                D: "Five"
            },
            correctAnswer: "C"
        },
        {
            id: "q3",
            question: "What should you do before the recording starts?",
            options: {
                A: "Read the questions",
                B: "Close the question paper",
                C: "Start writing an essay",
                D: "Ignore the instructions"
            },
            correctAnswer: "A"
        },
        {
            id: "q4",
            question: "What is a distractor in listening?",
            options: {
                A: "Information that may confuse the listener",
                B: "The correct spelling",
                C: "A paragraph title",
                D: "A reading technique"
            },
            correctAnswer: "A"
        },
        {
            id: "q5",
            question: "Why are keywords useful?",
            options: {
                A: "They help you follow the information",
                B: "They replace the recording",
                C: "They make the audio louder",
                D: "They remove questions"
            },
            correctAnswer: "A"
        },
        {
            id: "q6",
            question: "What should you check when writing an answer?",
            options: {
                A: "Spelling",
                B: "Page color",
                C: "Font size only",
                D: "The speaker's clothes"
            },
            correctAnswer: "A"
        },
        {
            id: "q7",
            question: "What does a speaker's tone sometimes show?",
            options: {
                A: "Attitude or feeling",
                B: "The word count",
                C: "The page number",
                D: "The spelling rules"
            },
            correctAnswer: "A"
        },
        {
            id: "q8",
            question: "What should you do if you miss one answer?",
            options: {
                A: "Keep listening for the next answer",
                B: "Stop listening completely",
                C: "Leave the test",
                D: "Ignore all remaining questions"
            },
            correctAnswer: "A"
        },
        {
            id: "q9",
            question: "What does 'multiple choice' mean?",
            options: {
                A: "Choosing from several options",
                B: "Writing a long essay",
                C: "Reading aloud",
                D: "Repeating a recording"
            },
            correctAnswer: "A"
        },
        {
            id: "q10",
            question: "Why should you follow the word limit?",
            options: {
                A: "Extra words may make an answer incorrect",
                B: "It changes the audio",
                C: "It removes the questions",
                D: "It increases the recording speed"
            },
            correctAnswer: "A"
        }
    ],

    "English Vocabulary Builder": [
        {
            id: "q1",
            question: "What is the synonym of 'Abundant'?",
            options: {
                A: "Scarce",
                B: "Plentiful",
                C: "Empty",
                D: "Weak"
            },
            correctAnswer: "B"
        },
        {
            id: "q2",
            question: "What is the antonym of 'Brave'?",
            options: {
                A: "Courageous",
                B: "Fearless",
                C: "Cowardly",
                D: "Bold"
            },
            correctAnswer: "C"
        },
        {
            id: "q3",
            question: "What does 'Benevolent' mean?",
            options: {
                A: "Kind and generous",
                B: "Angry",
                C: "Careless",
                D: "Unfriendly"
            },
            correctAnswer: "A"
        },
        {
            id: "q4",
            question: "Choose the correct meaning of 'Rapid'.",
            options: {
                A: "Slow",
                B: "Fast",
                C: "Quiet",
                D: "Weak"
            },
            correctAnswer: "B"
        },
        {
            id: "q5",
            question: "What is the synonym of 'Begin'?",
            options: {
                A: "Finish",
                B: "Stop",
                C: "Start",
                D: "Close"
            },
            correctAnswer: "C"
        },
        {
            id: "q6",
            question: "What does 'Fragile' mean?",
            options: {
                A: "Easily broken",
                B: "Very strong",
                C: "Very large",
                D: "Extremely fast"
            },
            correctAnswer: "A"
        },
        {
            id: "q7",
            question: "What is the antonym of 'Ancient'?",
            options: {
                A: "Old",
                B: "Historic",
                C: "Modern",
                D: "Past"
            },
            correctAnswer: "C"
        },
        {
            id: "q8",
            question: "What does 'Generous' mean?",
            options: {
                A: "Willing to give and share",
                B: "Unkind",
                C: "Lazy",
                D: "Dishonest"
            },
            correctAnswer: "A"
        },
        {
            id: "q9",
            question: "Choose the synonym of 'Difficult'.",
            options: {
                A: "Easy",
                B: "Simple",
                C: "Hard",
                D: "Clear"
            },
            correctAnswer: "C"
        },
        {
            id: "q10",
            question: "What does 'Honest' mean?",
            options: {
                A: "Truthful",
                B: "Careless",
                C: "Rude",
                D: "Confused"
            },
            correctAnswer: "A"
        }
    ],

    "Tongue Twisters": [
        {
            id: "q1",
            question: "Which sentence is a tongue twister?",
            options: {
                A: "The sun is bright.",
                B: "She sells seashells by the seashore.",
                C: "I like apples.",
                D: "This is my book."
            },
            correctAnswer: "B"
        },
        {
            id: "q2",
            question: "Which sound is repeated in 'Peter Piper picked a peck'?",
            options: {
                A: "B",
                B: "P",
                C: "T",
                D: "M"
            },
            correctAnswer: "B"
        },
        {
            id: "q3",
            question: "What is a tongue twister mainly used to practice?",
            options: {
                A: "Pronunciation",
                B: "Essay writing",
                C: "Mathematics",
                D: "Drawing"
            },
            correctAnswer: "A"
        },
        {
            id: "q4",
            question: "Which word pair has similar beginning sounds?",
            options: {
                A: "Big ball",
                B: "Cat dog",
                C: "Sun moon",
                D: "Book pen"
            },
            correctAnswer: "A"
        },
        {
            id: "q5",
            question: "Which sound is repeated in 'Six slippery snails'?",
            options: {
                A: "S",
                B: "B",
                C: "D",
                D: "G"
            },
            correctAnswer: "A"
        },
        {
            id: "q6",
            question: "What should you focus on while practicing tongue twisters?",
            options: {
                A: "Clear pronunciation",
                B: "Writing speed",
                C: "Drawing",
                D: "Silent reading only"
            },
            correctAnswer: "A"
        },
        {
            id: "q7",
            question: "Which word completes the phrase: 'Red lorry, yellow ____'?",
            options: {
                A: "Bus",
                B: "Lorry",
                C: "Car",
                D: "Train"
            },
            correctAnswer: "B"
        },
        {
            id: "q8",
            question: "Which sound is repeated in 'Fresh fried fish'?",
            options: {
                A: "F",
                B: "M",
                C: "T",
                D: "L"
            },
            correctAnswer: "A"
        },
        {
            id: "q9",
            question: "How should beginners practice a tongue twister?",
            options: {
                A: "Slowly and clearly at first",
                B: "As fast as possible immediately",
                C: "Without saying the words",
                D: "Only by writing it"
            },
            correctAnswer: "A"
        },
        {
            id: "q10",
            question: "What can regular tongue-twister practice improve?",
            options: {
                A: "Speech clarity",
                B: "Typing speed only",
                C: "Drawing skills",
                D: "Memory of numbers only"
            },
            correctAnswer: "A"
        }
    ],

    "Kids English Learning": [
        {
            id: "q1",
            question: "What is the plural of 'Cat'?",
            options: {
                A: "Cates",
                B: "Cats",
                C: "Caties",
                D: "Cat"
            },
            correctAnswer: "B"
        },
        {
            id: "q2",
            question: "Which one is a color?",
            options: {
                A: "Apple",
                B: "Blue",
                C: "Table",
                D: "Run"
            },
            correctAnswer: "B"
        },
        {
            id: "q3",
            question: "Choose the correct spelling.",
            options: {
                A: "Apel",
                B: "Apple",
                C: "Aplle",
                D: "Appel"
            },
            correctAnswer: "B"
        },
        {
            id: "q4",
            question: "What is the opposite of 'Hot'?",
            options: {
                A: "Warm",
                B: "Cold",
                C: "Big",
                D: "Tall"
            },
            correctAnswer: "B"
        },
        {
            id: "q5",
            question: "Which animal says 'Meow'?",
            options: {
                A: "Dog",
                B: "Cow",
                C: "Cat",
                D: "Duck"
            },
            correctAnswer: "C"
        },
        {
            id: "q6",
            question: "Choose the correct article: ___ orange.",
            options: {
                A: "A",
                B: "An",
                C: "Thee",
                D: "No"
            },
            correctAnswer: "B"
        },
        {
            id: "q7",
            question: "Which word is a number?",
            options: {
                A: "Seven",
                B: "Green",
                C: "Happy",
                D: "Jump"
            },
            correctAnswer: "A"
        },
        {
            id: "q8",
            question: "Choose the correct sentence.",
            options: {
                A: "He are happy.",
                B: "He is happy.",
                C: "He am happy.",
                D: "He be happy."
            },
            correctAnswer: "B"
        },
        {
            id: "q9",
            question: "What is the opposite of 'Big'?",
            options: {
                A: "Large",
                B: "Huge",
                C: "Small",
                D: "Tall"
            },
            correctAnswer: "C"
        },
        {
            id: "q10",
            question: "Which one is a fruit?",
            options: {
                A: "Carrot",
                B: "Potato",
                C: "Mango",
                D: "Onion"
            },
            correctAnswer: "C"
        }
    ]
};


// GET QUIZ QUESTIONS - ENROLLED STUDENTS ONLY
app.get("/api/quiz", requireStudent, async (req, res) => {
    try {
        const courseTitle = req.query.course || "English Grammar Mastery";
        const studentEmail = req.session.user.email;

        // Find the selected course
        const course = await Course.findOne({
            title: courseTitle
        });

        if (!course) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        // Check student enrollment
        const enrollment = await Enrollment.findOne({
            studentEmail,
            courseId: course._id
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "You must enroll in this course before taking its quiz."
            });
        }

        // Get quiz questions
        const questions = quizQuestionBanks[courseTitle];

        if (!questions) {
            return res.status(404).json({
                message: "Quiz not available for this course yet."
            });
        }

        // Do not send correct answers to the browser
        const safeQuestions = questions.map(question => ({
            id: question.id,
            question: question.question,
            options: question.options
        }));

        res.json(safeQuestions);

    } catch (error) {
        console.log("Quiz loading error:", error);

        res.status(500).json({
            message: "Unable to load quiz questions."
        });
    }
});
// ASSIGNMENT QUESTION BANK

const assignmentQuestionBanks = {

    "English Grammar Mastery": {
        type: "grammar",
        totalMarks: 10
    },

    "Daily Use English": {
        type: "objective",
        totalMarks: 10,
        questions: [
            {
                id: "q1",
                question: "How do you greet someone in the morning?",
                options: ["Good night", "Good morning", "Goodbye", "See you"],
                answer: "Good morning",
                marks: 2
            },
            {
                id: "q2",
                question: "What do you say when someone helps you?",
                options: ["Sorry", "Welcome", "Thank you", "Goodbye"],
                answer: "Thank you",
                marks: 2
            },
            {
                id: "q3",
                question: "Which sentence is correct?",
                options: [
                    "I goes to school.",
                    "I go to school.",
                    "I going school.",
                    "I gone school."
                ],
                answer: "I go to school.",
                marks: 2
            },
            {
                id: "q4",
                question: "What is the opposite of 'Happy'?",
                options: ["Glad", "Joyful", "Sad", "Excited"],
                answer: "Sad",
                marks: 2
            },
            {
                id: "q5",
                question: "How do you politely ask for help?",
                options: [
                    "Help me now!",
                    "Could you please help me?",
                    "Go away.",
                    "Be quiet."
                ],
                answer: "Could you please help me?",
                marks: 2
            }
        ]
    },

    "IELTS Writing": {
        type: "teacher-review",
        totalMarks: 10,
        questions: [
            {
                id: "q1",
                question: "Write an essay of approximately 250 words on the advantages and disadvantages of online education.",
                marks: 10
            }
        ]
    },

    "IELTS Speaking": {
        type: "teacher-review",
        totalMarks: 10,
        questions: [
            {
                id: "q1",
                question: "Describe your hometown. Include where it is, what it is famous for, and why you like it.",
                marks: 10
            }
        ]
    },

    "IELTS Reading": {
        type: "objective",
        totalMarks: 10,
        questions: [
            {
                id: "q1",
                question: "What is the main purpose of a reading passage?",
                options: [
                    "To communicate information",
                    "To calculate numbers",
                    "To draw pictures",
                    "To play music"
                ],
                answer: "To communicate information",
                marks: 2
            },
            {
                id: "q2",
                question: "What does 'rapid' mean?",
                options: ["Slow", "Fast", "Weak", "Quiet"],
                answer: "Fast",
                marks: 2
            },
            {
                id: "q3",
                question: "Which skill helps identify the main idea quickly?",
                options: ["Scanning", "Skimming", "Speaking", "Writing"],
                answer: "Skimming",
                marks: 2
            },
            {
                id: "q4",
                question: "What does 'ancient' mean?",
                options: ["Modern", "New", "Very old", "Future"],
                answer: "Very old",
                marks: 2
            },
            {
                id: "q5",
                question: "What is a synonym?",
                options: [
                    "A word with a similar meaning",
                    "A word with opposite meaning",
                    "A punctuation mark",
                    "A sentence"
                ],
                answer: "A word with a similar meaning",
                marks: 2
            }
        ]
    },

    "IELTS Listening": {
        type: "objective",
        totalMarks: 10,
        questions: [
            {
                id: "q1",
                question: "Which skill is most important in IELTS Listening?",
                options: [
                    "Understanding spoken information",
                    "Drawing diagrams",
                    "Writing essays",
                    "Reading silently"
                ],
                answer: "Understanding spoken information",
                marks: 2
            },
            {
                id: "q2",
                question: "What should you do before listening to a recording?",
                options: [
                    "Read the questions",
                    "Close the book",
                    "Ignore the instructions",
                    "Start writing randomly"
                ],
                answer: "Read the questions",
                marks: 2
            },
            {
                id: "q3",
                question: "What is a synonym of 'begin'?",
                options: ["Finish", "Start", "Stop", "Leave"],
                answer: "Start",
                marks: 2
            },
            {
                id: "q4",
                question: "Which information is commonly tested?",
                options: [
                    "Names and numbers",
                    "Drawing skills",
                    "Physical strength",
                    "Painting styles"
                ],
                answer: "Names and numbers",
                marks: 2
            },
            {
                id: "q5",
                question: "What should you do if you miss an answer?",
                options: [
                    "Stop listening",
                    "Continue with the next question",
                    "Leave the test",
                    "Ignore the remaining audio"
                ],
                answer: "Continue with the next question",
                marks: 2
            }
        ]
    },

    "English Vocabulary Builder": {
        type: "objective",
        totalMarks: 10,
        questions: [
            {
                id: "q1",
                question: "What is the synonym of 'Happy'?",
                options: ["Sad", "Joyful", "Angry", "Tired"],
                answer: "Joyful",
                marks: 2
            },
            {
                id: "q2",
                question: "What is the opposite of 'Expand'?",
                options: ["Grow", "Increase", "Shrink", "Develop"],
                answer: "Shrink",
                marks: 2
            },
            {
                id: "q3",
                question: "What does 'Generous' mean?",
                options: [
                    "Willing to give",
                    "Very angry",
                    "Always late",
                    "Very lazy"
                ],
                answer: "Willing to give",
                marks: 2
            },
            {
                id: "q4",
                question: "What is the synonym of 'Quick'?",
                options: ["Slow", "Rapid", "Weak", "Dull"],
                answer: "Rapid",
                marks: 2
            },
            {
                id: "q5",
                question: "What is the opposite of 'Ancient'?",
                options: ["Old", "Historic", "Modern", "Past"],
                answer: "Modern",
                marks: 2
            }
        ]
    },

    "Tongue Twisters": {
        type: "objective",
        totalMarks: 10,
        questions: [
            {
                id: "q1",
                question: "Which sentence is a tongue twister?",
                options: [
                    "The sun is bright.",
                    "She sells seashells by the seashore.",
                    "I like apples.",
                    "This is my book."
                ],
                answer: "She sells seashells by the seashore.",
                marks: 2
            },
            {
                id: "q2",
                question: "Which sound is repeated in 'Peter Piper picked a peck of pickled peppers'?",
                options: ["B", "P", "T", "M"],
                answer: "P",
                marks: 2
            },
            {
                id: "q3",
                question: "What is the main purpose of tongue twisters?",
                options: [
                    "Improve pronunciation",
                    "Teach mathematics",
                    "Improve drawing",
                    "Learn geography"
                ],
                answer: "Improve pronunciation",
                marks: 2
            },
            {
                id: "q4",
                question: "Which word completes the phrase: 'How much wood would a woodchuck ____?'",
                options: ["Eat", "Chuck", "Read", "Write"],
                answer: "Chuck",
                marks: 2
            },
            {
                id: "q5",
                question: "Tongue twisters mainly help improve which skill?",
                options: [
                    "Pronunciation and fluency",
                    "Cooking",
                    "Swimming",
                    "Drawing"
                ],
                answer: "Pronunciation and fluency",
                marks: 2
            }
        ]
    },

    "Kids English Learning": {
        type: "objective",
        totalMarks: 10,
        questions: [
            {
                id: "q1",
                question: "Which one is a fruit?",
                options: ["Car", "Apple", "Chair", "Book"],
                answer: "Apple",
                marks: 2
            },
            {
                id: "q2",
                question: "How many letters are there in the English alphabet?",
                options: ["20", "24", "26", "30"],
                answer: "26",
                marks: 2
            },
            {
                id: "q3",
                question: "What is the plural of 'Cat'?",
                options: ["Cates", "Cats", "Caties", "Cat"],
                answer: "Cats",
                marks: 2
            },
            {
                id: "q4",
                question: "Which word is a color?",
                options: ["Run", "Blue", "Jump", "Eat"],
                answer: "Blue",
                marks: 2
            },
            {
                id: "q5",
                question: "Which sentence is correct?",
                options: [
                    "She are happy.",
                    "She is happy.",
                    "She am happy.",
                    "She be happy."
                ],
                answer: "She is happy.",
                marks: 2
            }
        ]
    }

};

// SUBMIT QUIZ - ENROLLED STUDENTS ONLY
app.post("/api/quiz/submit", requireStudent, async (req, res) => {
    try {
        const { answers, courseTitle } = req.body;

        const selectedCourse = courseTitle || "English Grammar Mastery";
        const studentEmail = req.session.user.email;

        // Find the selected course
        const course = await Course.findOne({
            title: selectedCourse
        });

        if (!course) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        // Check student enrollment
        const enrollment = await Enrollment.findOne({
            studentEmail,
            courseId: course._id
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "You are not enrolled in this course."
            });
        }

        // Get quiz questions
        const questions = quizQuestionBanks[selectedCourse];

        if (!questions) {
            return res.status(404).json({
                message: "Quiz not available for this course."
            });
        }

        // Validate answers
        if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
            return res.status(400).json({
                message: "Please submit your answers."
            });
        }

        if (Object.keys(answers).length !== questions.length) {
            return res.status(400).json({
                message: "Please answer all questions."
            });
        }
        // Validate submitted question IDs
        const validQuestionIds = questions.map(question => String(question.id));

        const submittedQuestionIds = Object.keys(answers);

        if (!submittedQuestionIds.every(id => validQuestionIds.includes(id))) {
            return res.status(400).json({
                message: "Invalid question submitted."
            });
        }       

        let score = 0;

        // Calculate score on the server
        for (const question of questions) {
            const selectedAnswer = answers[question.id];

            if (
                typeof selectedAnswer !== "string" ||
                !Object.prototype.hasOwnProperty.call(
                    question.options,
                    selectedAnswer
                )
            ) {
                return res.status(400).json({
                    message: "Invalid quiz answer."
                });
            }

            if (selectedAnswer === question.correctAnswer) {
                score++;
            }
        }

        res.json({
            message: "Quiz completed successfully!",
            courseTitle: selectedCourse,
            score: score,
            total: questions.length,
            percentage: Math.round(
                (score / questions.length) * 100
            )
        });

    } catch (error) {
        console.log("Quiz submission error:", error);

        res.status(500).json({
            message: "Unable to calculate quiz result."
        });
    }
});

// =====================================
// GET ASSIGNMENT QUESTIONS
// =====================================

app.get("/api/assignment", requireStudent, async (req, res) => {
    try {
        const courseTitle = req.query.course;

        if (!courseTitle || !assignmentQuestionBanks[courseTitle]) {
            return res.status(404).json({
                message: "Assignment not found."
            });
        }

        const course = await Course.findOne({
            title: courseTitle
        });

        if (!course) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        const studentEmail = req.session.user.email;

        const enrollment = await Enrollment.findOne({
            studentEmail,
            courseId: course._id
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "You are not enrolled in this course."
            });
        }

        const assignment = assignmentQuestionBanks[courseTitle];

        if (assignment.type === "grammar") {
            return res.json({
                courseTitle,
                type: "grammar",
                totalMarks: assignment.totalMarks
            });
        }

        const questions = assignment.questions.map(q => ({
            id: q.id,
            question: q.question,
            options: q.options,
            marks: q.marks
        }));

        res.json({
            courseTitle,
            type: assignment.type,
            totalMarks: assignment.totalMarks,
            questions
        });

    } catch (error) {
        console.log("Get assignment error:", error);

        res.status(500).json({
            message: "Unable to load assignment."
        });
    }
});


// =====================================
// SUBMIT ASSIGNMENT
// =====================================

app.post("/api/assignment/submit", requireStudent, async (req, res) => {
    try {
        const { courseTitle, answers } = req.body;

        if (!courseTitle || !assignmentQuestionBanks[courseTitle]) {
            return res.status(400).json({
                message: "Invalid course assignment."
            });
        }

        const assignment = assignmentQuestionBanks[courseTitle];

        const studentEmail = req.session.user.email;

        const course = await Course.findOne({
            title: courseTitle
        });

        if (!course) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        const enrollment = await Enrollment.findOne({
            studentEmail,
            courseId: course._id
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "You are not enrolled in this course."
            });
        }

        if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
            return res.status(400).json({
                message: "Please submit valid answers."
            });
        }

        // =====================================
        // GRAMMAR ASSIGNMENT
        // =====================================

        if (assignment.type === "grammar") {

            const {
                question1,
                question2,
                question3
            } = answers;

            if (
                !Array.isArray(question1) ||
                question1.length !== 5 ||
                !Array.isArray(question2) ||
                question2.length !== 5 ||
                !question3 ||
                typeof question3 !== "object" ||
                Array.isArray(question3) ||
                typeof question3.noun !== "string" ||
                typeof question3.verb !== "string" ||
                typeof question3.adjective !== "string"
            ) {
                return res.status(400).json({
                    message: "Please complete all assignment questions."
                });
            }

            const allAnswers = [
                ...question1,
                ...question2,
                question3.noun,
                question3.verb,
                question3.adjective
            ];

            if (allAnswers.some(a =>
                typeof a !== "string" || !a.trim()
            )) {
                return res.status(400).json({
                    message: "Please fill in all answers."
                });
            }

            let score = 0;
            const feedback = [];

            // Q1: Five sentences = 4 marks
            const sentenceText = question1.join(" ");

            const sentences = sentenceText
                .split(/[.!?]+/)
                .filter(s => s.trim().length > 0);

            const sentenceMarks = Math.min(sentences.length, 5) * 0.8;

            score += sentenceMarks;

            feedback.push(
                `Q1: ${sentenceMarks.toFixed(1)}/4 marks.`
            );

            // Q2: Plural answers = 4 marks
            const correctPlurals = [
                "children",
                "books",
                "women",
                "men",
                "boxes"
            ];

            let pluralMarks = 0;

            question2.forEach((answer, index) => {
                if (
                    answer.trim().toLowerCase() ===
                    correctPlurals[index]
                ) {
                    pluralMarks += 0.8;
                }
            });

            score += pluralMarks;

            feedback.push(
                `Q2: ${pluralMarks.toFixed(1)}/4 marks.`
            );

            // Q3: Noun, verb and adjective = 2 marks
            const nounAnswer = question3.noun
                .trim().toLowerCase().replace(/[.,]/g, "");

            const verbAnswer = question3.verb
                .trim().toLowerCase().replace(/[.,]/g, "");

            const adjectiveAnswer = question3.adjective
                .trim().toLowerCase().replace(/[.,]/g, "");

            let grammarMarks = 0;

            const nouns = nounAnswer
                .split(/[\s,]+/)
                .filter(Boolean);

            if (nouns.includes("girl") && nouns.includes("book")) {
                grammarMarks += 1;
            } else if (nouns.includes("girl") || nouns.includes("book")) {
                grammarMarks += 0.5;
            }

            if (verbAnswer === "reads") {
                grammarMarks += 0.5;
            }

            if (adjectiveAnswer === "beautiful") {
                grammarMarks += 0.5;
            }

            score += grammarMarks;

            feedback.push(
                `Q3: ${grammarMarks.toFixed(1)}/2 marks.`
            );

            score = Math.round(score * 10) / 10;

            const percentage = Math.round(
                (score / assignment.totalMarks) * 100
            );

            const submission = new AssignmentSubmission({
                studentEmail,
                courseTitle,
                answers,
                score,
                totalMarks: assignment.totalMarks,
                percentage,
                feedback
            });

            await submission.save();

            return res.json({
                message: "Assignment submitted successfully!",
                score,
                totalMarks: assignment.totalMarks,
                percentage,
                feedback,
                status: "Graded"
            });
        }


        // =====================================
        // OBJECTIVE ASSIGNMENTS
        // =====================================

        if (assignment.type === "objective") {

            const questions = assignment.questions;

            if (
                Object.keys(answers).length !== questions.length ||
                questions.some(q =>
                    typeof answers[q.id] !== "string" ||
                    !answers[q.id].trim()
                ) ||
                Object.keys(answers).some(id =>
                    !questions.some(q => q.id === id)
                )
            ) {
                return res.status(400).json({
                    message: "Please answer all questions."
                });
            }

            let score = 0;
            const feedback = [];

            questions.forEach(q => {
                const correct =
                    answers[q.id].trim().toLowerCase() ===
                    q.answer.trim().toLowerCase();

                if (correct) {
                    score += q.marks;
                }

                feedback.push(
                    `${q.id}: ${correct ? "Correct" : "Incorrect"}`
                );
            });

            const percentage = Math.round(
                (score / assignment.totalMarks) * 100
            );

            const submission = new AssignmentSubmission({
                studentEmail,
                courseTitle,
                answers,
                score,
                totalMarks: assignment.totalMarks,
                percentage,
                feedback
            });

            await submission.save();

            return res.json({
                message: "Assignment submitted and graded successfully!",
                score,
                totalMarks: assignment.totalMarks,
                percentage,
                feedback,
                status: "Graded"
            });
        }


        // =====================================
        // IELTS WRITING / SPEAKING
        // TEACHER REVIEW
        // =====================================


        if (assignment.type === "teacher-review") {

            const questions = assignment.questions;

            if (
                Object.keys(answers).length !== questions.length ||
                questions.some(q =>
                    typeof answers[q.id] !== "string" ||
                    !answers[q.id].trim()
                ) ||
                Object.keys(answers).some(id =>
                    !questions.some(q => q.id === id)
                )
            ) {
                return res.status(400).json({
                    message: "Please complete all questions."
                });
            }

            const submission = new AssignmentSubmission({
                studentEmail,
                courseTitle,
                answers,
                score: 0,
                totalMarks: assignment.totalMarks,
                percentage: 0,

                status: "Pending Review",

                feedback: [
                    "Submitted successfully. Awaiting teacher review."
                ]
            });

            await submission.save();

            return res.json({
                message: "Assignment submitted successfully!",

                status: "Pending Review",

                feedback: [
                    "Your submission is waiting for teacher evaluation."
                ]
            });
        }



        return res.status(400).json({
            message: "Unsupported assignment type."
        });

    } catch (error) {
        console.log("Assignment submission error:", error);

        res.status(500).json({
            message: "Unable to submit assignment."
        });
    }
});

// =====================================
// GET PENDING TEACHER ASSIGNMENTS
// =====================================

app.get("/api/teacher/assignments", requireTeacher, async (req, res) => {

    try {

        const submissions = await AssignmentSubmission.find({
            status: "Pending Review"
        }).sort({ submittedAt: -1 });

        res.json(submissions);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to load submissions."
        });

    }

});


// =====================================
// TEACHER GRADE ASSIGNMENT
// =====================================

app.post("/api/teacher/assignments/:id/grade", requireTeacher, async (req, res) => {

    try {

        const { score, feedback } = req.body;

        const submission = await AssignmentSubmission.findById(
            req.params.id
        );

        if (!submission) {
            return res.status(404).json({
                message: "Submission not found."
            });
        }

        if (submission.status !== "Pending Review") {
            return res.status(400).json({
                message: "This assignment has already been graded."
            });
        }

        const marks = Number(score);

        if (
            !Number.isFinite(marks) ||
            marks < 0 ||
            marks > submission.totalMarks
        ) {
            return res.status(400).json({
                message: "Invalid marks."
            });
        }

        if (typeof feedback !== "string" || !feedback.trim()) {
            return res.status(400).json({
                message: "Please provide feedback."
            });
        }

        submission.score = marks;

        submission.percentage = Math.round(
            (marks / submission.totalMarks) * 100
        );

        submission.feedback = [feedback.trim()];

        submission.status = "Graded";

        submission.reviewedBy = req.session.user.email;

        submission.reviewedAt = new Date();

        await submission.save();

        res.json({
            message: "Assignment graded successfully!",
            score: submission.score,
            totalMarks: submission.totalMarks,
            percentage: submission.percentage,
            status: submission.status
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to grade assignment."
        });

    }

});

// =====================================
// GET STUDENT ASSIGNMENT RESULTS
// =====================================

app.get("/api/assignment/results", requireStudent, async (req, res) => {

    try {

        const submissions = await AssignmentSubmission.find({
            studentEmail: req.session.user.email,
            status: "Graded"
        }).sort({ submittedAt: -1 });

        res.json(submissions);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to load assignment results."
        });

    }

});

// Serve static files
app.use(express.static(__dirname));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// REGISTER USER
app.post("/register", async (req, res) => {
    try {
        const { name, email, phone, password, confirmPassword, role } = req.body;

        if (!name || !email || !phone || !password || !confirmPassword || !role) {
            return res.status(400).send("Please fill in all fields.");
        }

        if (password !== confirmPassword) {
            return res.status(400).send("❌ Passwords do not match.");
        }

        if (!["Student", "Teacher"].includes(role)) {
            return res.status(400).send("Invalid role.");
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).send("❌ Email already registered.");
        }

        // Hash the password before saving
        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            name,
            email,
            phone,
            password: hashedPassword,
            role
        });

        await newUser.save();

        res.send("✅ Registration Successful!");

    } catch (err) {
        console.log(err);
        res.status(500).send("❌ Registration Failed.");
    }
});


// ===============================
// LOGIN USER
// ===============================

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Check whether the stored password is already hashed
        const isHashed = /^\$2[aby]\$/.test(user.password);

        let passwordMatch = false;

        if (isHashed) {
            passwordMatch = await bcrypt.compare(password, user.password);
        } else {
            // Temporary support for older plain-text accounts
            passwordMatch = password === user.password;

            if (passwordMatch) {
                // Convert old password into a bcrypt hash
                user.password = await bcrypt.hash(password, 12);
                await user.save();
            }
        }

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Create login session
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        res.json({
            message: "Login Successful",
            name: user.name,
            email: user.email,
            role: user.role
        });

    } catch (err) {
        console.log(err);

        res.status(500).json({
            message: "Login failed."
        });
    }
});
// LOGOUT USER
app.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                message: "Logout failed."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logout Successful"
        });
    });
});

//upload-course
app.post("/upload-course", requireTeacher, async (req, res) => {

    const { title, description, category, video, notes } = req.body;

    const newCourse = new Course({
        title,
        description,
        category,
        video,
        notes
    });

    await newCourse.save();

    res.send("✅ Course Uploaded Successfully!");

});

app.get("/courses-data", async (req, res) => {

    try {

        const courses = await Course.find();

        res.json(courses);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Error loading courses"
        });

    }

});

// Enroll Course
app.post("/enroll", requireStudent, async (req, res) => {
    try {
        const { courseId } = req.body;

        // Get email from the login session
        const studentEmail = req.session.user.email;

        if (!courseId) {
            return res.status(400).send("Course ID is required.");
        }

        // Check if course exists
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).send("Course not found.");
        }

        // Check existing enrollment
        const existingEnrollment = await Enrollment.findOne({
            studentEmail,
            courseId
        });

        if (existingEnrollment) {
            return res.send("❌ You are already enrolled in this course.");
        }

        // Create enrollment
        const newEnrollment = new Enrollment({
            studentEmail,
            courseId
        });

        await newEnrollment.save();

        res.send("✅ Enrollment Successful! You can now access the course.");

    } catch (error) {
        console.log(error);
        res.status(500).send("❌ Enrollment failed.");
    }
});

// GET MY ENROLLED COURSES
app.get("/my-courses", requireStudent, async (req, res) => {
    try {
        const studentEmail = req.session.user.email;

        const enrollments = await Enrollment.find({ studentEmail });

        const courseIds = enrollments.map(
            enrollment => enrollment.courseId
        );

        const courses = await Course.find({
            _id: { $in: courseIds }
        });

        res.json(courses);

    } catch (err) {
        console.log(err);
        res.status(500).send("Error loading enrolled courses.");
    }
});


// Add 9 default courses
app.get("/add-default-courses", async (req, res) => {

    try {

        const courses = [

            {
                title: "English Grammar Mastery",
                description: "Learn English grammar from beginner to advanced with practical examples and exercises.",
                category: "English",
                video: "https://www.youtube.com/embed/FRadN6uwjRE",
                notes: `English Grammar Mastery

            1. Parts of Speech

            Parts of speech are the basic categories of words in English.

            • Noun – names a person, place, thing, or idea.
            Example: student, school, book

            • Pronoun – replaces a noun.
            Example: he, she, it, they

            • Verb – shows an action or state.
            Example: run, study, is

            • Adjective – describes a noun.
            Example: beautiful, big, intelligent

            • Adverb – describes a verb, adjective, or another adverb.
            Example: quickly, slowly, very

            • Preposition – shows the relationship between words.
            Example: in, on, at, under

            • Conjunction – connects words or sentences.
            Example: and, but, because

            2. Tenses

            Tenses show the time of an action.

            • Present Tense
            Example: I study English every day.

            • Past Tense
            Example: I studied English yesterday.

            • Future Tense
            Example: I will study English tomorrow.

            Learn how to use Present, Past, and Future tenses correctly.

            3. Articles

            English has three articles:

            • A – used before a consonant sound.
            Example: a book

            • An – used before a vowel sound.
            Example: an apple

            • The – used for a specific person, place, or thing.
            Example: the sun

            4. Prepositions

            Prepositions show the relationship between words.

            Common prepositions:

            • in
            • on
            • at
            • under
            • above
            • beside
            • between
            • behind
            • near

            Examples:

            • The book is on the table.
            • She is in the classroom.
            • The bag is under the chair.
            • He is standing beside me.

            5. Sentence Structure

            A basic English sentence often follows:

            Subject + Verb + Object

            Example:

            • She reads books.
            Subject = She
            Verb = reads
            Object = books

            Another example:

            • They play football.

            Practice:

            • Identify the parts of speech in a sentence.
            • Change sentences into different tenses.
            • Choose the correct article: A, An, or The.
            • Complete sentences using suitable prepositions.
            • Create five sentences using Subject + Verb + Object.

            Grammar Tip:

            Practice English grammar regularly and use new grammar rules when speaking and writing.`
            },

            {
                title: "Daily Use English",
                description: "Learn common English words and sentences used in everyday life.",
                category: "English",
                video: "https://www.youtube.com/embed/vEE8BSij_U8",
                notes: `Daily Use English

            1. Greetings
            Learn common greetings used in everyday conversations.

            Examples:
            • Hello!
            • Hi, how are you?
            • Good morning.
            • Good afternoon.
            • Good evening.
            • Nice to meet you.

            2. Daily Conversations
            Useful sentences for everyday communication.

            Examples:
            • What are you doing?
            • Where are you going?
            • What time is it?
            • Can you help me?
            • Please wait a moment.
            • I understand.
            • I don't understand.

            3. Common Expressions
            • Thank you.
            • You're welcome.
            • Excuse me.
            • I'm sorry.
            • No problem.
            • That's okay.
            • See you later.
            • Take care.

            4. Asking Questions
            Who – asks about a person.
            What – asks about a thing.
            Where – asks about a place.
            When – asks about time.
            Why – asks about a reason.
            How – asks about a method or condition.

            5. Useful Sentences
            At school:
            • May I come in?
            • Can you explain this?
            • I have a question.

            At home:
            • I am hungry.
            • I am tired.
            • Please give me some water.

            Practice:
            • Practice five greetings.
            • Create five daily conversations.
            • Make questions using Who, What, Where, When, Why and How.
            • Practice speaking these sentences aloud.`
            },

            {
                title: "IELTS Writing",
                description: "Learn IELTS Writing Task 1 and Task 2 with useful strategies and examples.",
                category: "IELTS",
                video: "https://www.youtube.com/embed/oTe_2hmSHvw",
                notes: `IELTS Writing

            1. IELTS Writing Overview
            IELTS Writing has two main tasks.

            Task 1:
            Describe visual information such as graphs, charts, tables or diagrams.

            Task 2:
            Write an essay about a particular topic.

            2. Task 1 Structure
            A common structure is:

            • Introduction
            • Overview
            • Body Paragraph 1
            • Body Paragraph 2

            The introduction should paraphrase the question.

            The overview should describe the main trends or important features.

            3. Task 2 Structure
            A common essay structure is:

            • Introduction
            • Body Paragraph 1
            • Body Paragraph 2
            • Conclusion

            Explain your ideas clearly and support them with examples.

            4. Useful Linking Words

            Adding information:
            • Furthermore
            • Moreover
            • In addition

            Showing contrast:
            • However
            • Although
            • On the other hand

            Giving examples:
            • For example
            • For instance

            Showing results:
            • Therefore
            • As a result

            5. Writing Tips
            • Understand the question.
            • Organize your ideas clearly.
            • Use suitable vocabulary.
            • Check grammar and spelling.
            • Use clear paragraphs.
            • Support ideas with examples.

            Practice:
            • Write a Task 1 introduction.
            • Write an overview for a graph.
            • Write a Task 2 introduction.
            • Practice using linking words.
            • Write a short conclusion.`
            },

            {
                title: "IELTS Speaking",
                description: "Improve your IELTS speaking skills with practice questions and speaking strategies.",
                category: "IELTS",
                video: "https://www.youtube.com/embed/HrvVGX9oMng",
                notes: `IELTS Speaking

            1. Speaking Test Structure
            The IELTS Speaking test has three parts.

            Part 1:
            Questions about familiar topics.

            Part 2:
            Speak about a given topic for an extended response.

            Part 3:
            Discuss more general questions related to the Part 2 topic.

            2. Part 1
            Common topics include:

            • Family
            • Education
            • Hobbies
            • Food
            • Friends
            • Daily routine
            • Hometown

            Example:
            Question: What do you like to do in your free time?

            Answer:
            I enjoy reading books and listening to music in my free time.

            3. Part 2
            You may receive a topic card.

            A useful structure is:

            • Introduction
            • Main points
            • Details
            • Example
            • Conclusion

            Try to explain your ideas clearly.

            4. Part 3
            Useful phrases:

            • In my opinion...
            • I believe that...
            • One reason is...
            • For example...
            • On the other hand...
            • From my perspective...

            5. Fluency Practice
            • Speak English every day.
            • Learn useful vocabulary.
            • Practice answering questions.
            • Record yourself speaking.
            • Explain your ideas clearly.

            Practice:
            • Talk about your hometown.
            • Describe your favorite hobby.
            • Speak about your education.
            • Answer five Part 1 questions.
            • Practice a two-minute topic.`
            },

            {
                title: "IELTS Reading",
                description: "Develop reading skills and learn useful strategies for the IELTS Reading test.",
                category: "IELTS",
                video: "https://www.youtube.com/embed/KadZ3KYzM0I",
                notes: `IELTS Reading

            1. Reading Overview
            The IELTS Reading test checks your ability to understand written English.

            Important skills include:

            • Finding information
            • Understanding main ideas
            • Identifying details
            • Understanding vocabulary
            • Making conclusions

            2. Skimming
            Skimming means reading quickly to understand the main idea.

            When skimming:
            • Read the title.
            • Look at headings.
            • Read the first sentence of paragraphs.
            • Notice important words.

            3. Scanning
            Scanning means looking quickly for specific information.

            Look for:
            • Names
            • Dates
            • Numbers
            • Places
            • Keywords

            4. Finding Keywords
            Keywords help you locate information in a passage.

            Example:
            Question: When was the university established?

            Keywords:
            university + established

            5. True / False / Not Given

            TRUE:
            The statement agrees with the passage.

            FALSE:
            The statement contradicts the passage.

            NOT GIVEN:
            The passage does not provide enough information.

            Reading Tips:
            • Do not spend too long on one question.
            • Look for keywords.
            • Read questions carefully.
            • Pay attention to synonyms.
            • Check spelling.

            Practice:
            • Practice skimming short passages.
            • Find keywords in questions.
            • Practice scanning for names and dates.
            • Practice True/False/Not Given questions.
            • Read an English article every day.`
            },

            {
                title: "IELTS Listening",
                description: "Improve listening skills and learn strategies for different IELTS listening question types.",
                category: "IELTS",
                video: "https://www.youtube.com/embed/82YKeI784YU",
                notes: `IELTS Listening

            1. Listening Overview
            The IELTS Listening test checks your ability to understand spoken English.

            You may hear:
            • Conversations
            • Interviews
            • Discussions
            • Short talks

            2. Listening Strategies

            Before listening:
            • Read the questions carefully.
            • Identify keywords.
            • Predict the type of answer.

            During listening:
            • Listen for important information.
            • Follow the order of the questions.
            • Pay attention to corrections.

            3. Keywords
            Important information may be expressed using different words.

            Example:

            Question:
            What time does the train leave?

            Recording:
            The train departs at 8:30.

            Leave = Departs

            4. Multiple Choice
            • Read all options.
            • Identify important differences.
            • Listen carefully.
            • Choose the answer based on the recording.

            5. Sentence Completion
            Read the sentence before listening.

            Predict what type of word is missing.

            It could be:
            • A number
            • A name
            • A place
            • A noun
            • A verb

            Listening Tips:
            • Practice listening every day.
            • Listen to English educational videos.
            • Pay attention to keywords.
            • Check spelling.
            • Do not panic if you miss one answer.

            Practice:
            • Listen to a short English conversation.
            • Write down important keywords.
            • Practice multiple-choice questions.
            • Practice sentence completion.
            • Listen to English regularly.`
            },

            {
                title: "English Vocabulary Builder",
                description: "Learn useful English vocabulary, meanings, synonyms, and everyday words.",
                category: "English",
                video: "https://www.youtube.com/embed/_s1rIKaoAyM",
                notes: `English Vocabulary Builder

            1. Common Words
            Learning common words helps improve everyday communication.

            Examples:

            Happy – feeling good
            Quick – fast
            Begin – start
            Large – big
            Small – little

            2. Synonyms
            Synonyms are words with similar meanings.

            Examples:

            Happy – joyful
            Big – large
            Fast – quick
            Smart – intelligent
            Begin – start

            3. Antonyms
            Antonyms are words with opposite meanings.

            Examples:

            Hot – cold
            Big – small
            Easy – difficult
            Early – late
            Strong – weak

            4. Phrasal Verbs
            Phrasal verbs combine a verb with another word.

            Examples:

            Give up – stop trying
            Look after – take care of
            Find out – discover
            Wake up – stop sleeping
            Turn on – activate

            5. Daily Vocabulary

            Useful words:
            • Important
            • Comfortable
            • Difficult
            • Beautiful
            • Interesting
            • Different
            • Necessary
            • Helpful

            Vocabulary Tips:
            • Learn a few new words every day.
            • Write example sentences.
            • Review old words.
            • Learn synonyms and antonyms.
            • Use new words while speaking.

            Practice:
            • Learn 10 new words.
            • Write one sentence for each word.
            • Find five synonyms.
            • Find five antonyms.
            • Practice five phrasal verbs.`
            },

            {
                title: "Tongue Twisters",
                description: "Improve English pronunciation and speaking fluency through fun tongue twister practice.",
                category: "English",
                video: "https://www.youtube.com/embed/xPXu5GoUHH0",
                notes: `Tongue Twisters

            1. What Are Tongue Twisters?
            Tongue twisters are phrases that can be difficult to say quickly and clearly.

            They help improve:

            • Pronunciation
            • Speaking speed
            • Clarity
            • Fluency
            • Confidence

            2. Pronunciation Practice
            Focus on difficult sounds.

            Examples:
            • P and B
            • S and SH
            • TH and T
            • R and L

            3. Speaking Speed
            Start slowly.

            Say the phrase clearly.

            Then gradually increase your speed.

            Accuracy is more important than speed.

            4. Fluency Practice

            Try:

            First time – slowly
            Second time – normally
            Third time – faster

            5. Daily Practice
            Practice for a few minutes every day.

            You can record yourself and listen to your pronunciation.

            Practice:
            • Practice difficult English sounds.
            • Repeat phrases slowly.
            • Increase speaking speed gradually.
            • Record your voice.
            • Practice pronunciation regularly.`
            },

            {
                title: "Kids English Learning",
                description: "Fun and simple English lessons for children using stories, vocabulary, and activities.",
                category: "English",
                video: "https://www.youtube.com/embed/by1QAoRcc-U",
                notes: `Kids English Learning 

            1. Alphabet 

            Learn the English alphabet from A to Z. 

            A – Apple 
            B – Ball 
            C – Cat 
            D – Dog 
            E – Elephant 

            2. Numbers 

            1 – One 
            2 – Two 
            3 – Three 
            4 – Four 
            5 – Five 
            6 – Six 
            7 – Seven 
            8 – Eight 
            9 – Nine 
            10 – Ten 

            3. Colors 

            Common colors: 

            • Red 
            • Blue 
            • Green 
            • Yellow 
            • Orange 
            • Purple 
            • Black 
            • White 
            • Pink 
            • Brown 

            4. Animals 

            Common animal names: 

            • Cat 
            • Dog 
            • Cow 
            • Lion 
            • Tiger 
            • Elephant 
            • Monkey 
            • Rabbit 
            • Horse 
            • Bird 

            5. Simple English Sentences 

            • My name is Sami. 
            • I am a student. 
            • This is a book. 
            • I like apples. 
            • I have a pencil. 
            • The cat is small. 
            • This is my school. 

            Fun Learning Activities: 

            • Practice the alphabet. 
            • Count numbers. 
            • Name different colors. 
            • Name animals. 
            • Make simple English sentences. 

            Practice: 
            • Write A to Z. 
            • Count from 1 to 20. 
            • Name five colors. 
            • Name five animals. 
            • Create five simple English sentences.`
            }

        ];

        // Add default courses without deleting existing courses
        for (const course of courses) {

            await Course.updateOne(
                { title: course.title },
                { $setOnInsert: course },
                { upsert: true }
            );
        }
        
        res.send("✅ 9 Courses Added Successfully!");
        

        

    } catch (err) {

        console.log(err);

        res.send("❌ Failed to add courses.");

    }

});

// Get single course
app.get("/course/:id", async (req, res) => {

    try {

        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).send("Course not found");
        }

        res.json(course);

    } catch (err) {

        console.log(err);

        res.status(500).send("Failed to load course");

    }

});
// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});