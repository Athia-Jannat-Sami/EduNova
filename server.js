require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const User = require("./models/User");
const Course = require("./models/Course");
const Enrollment = require("./models/Enrollment");
const path = require("path");

const app = express();
const PORT = 3000;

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

// Serve static files
app.use(express.static(__dirname));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

//register page
app.post("/register", async (req, res) => {
    try {
        const { name, email, phone, password, confirmPassword, role } = req.body;

        if (password !== confirmPassword) {
            return res.send("❌ Passwords do not match.");
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.send("❌ Email already registered.");
        }

        const newUser = new User({
            name,
            email,
            phone,
            password,
            role
        });

        await newUser.save();

        res.send("✅ Registration Successful!");
    } catch (err) {
        console.log(err);
        res.send("❌ Registration Failed.");
    }

});

// ===============================
// LOGIN USER
// ===============================

app.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;


        // Find user by email

        const user = await User.findOne({ email });


        if (!user) {

            return res.status(401).json({
                message: "User not found."
            });

        }


        // Check password

        if (user.password !== password) {

            return res.status(401).json({
                message: "Incorrect password."
            });

        }


        // Login successful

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

//upload-course
app.post("/upload-course", async (req, res) => {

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

app.post("/enroll", async (req, res) => {

    try {

        const { studentEmail, courseId } = req.body;

        // Check if email is registered
        const student = await User.findOne({
            email: studentEmail
        });

        if (!student) {

            return res.send(
                "❌ This email is not registered. Please register first."
            );

        }

        // Check if course exists
        const course = await Course.findById(courseId);

        if (!course) {

            return res.send(
                "❌ Course not found."
            );

        }

        // Check if already enrolled
        const existingEnrollment =
            await Enrollment.findOne({
                studentEmail: studentEmail,
                courseId: courseId
            });

        if (existingEnrollment) {

            return res.send(
                "❌ You are already enrolled in this course."
            );

        }

        // Create enrollment
        const newEnrollment =
            new Enrollment({
                studentEmail: studentEmail,
                courseId: courseId
            });

        await newEnrollment.save();

        res.send(
            "✅ Enrollment Successful! You can now access the course."
        );

    } catch (error) {

        console.log(error);

        res.status(500).send(
            "❌ Enrollment failed."
        );

    }

});

// Get My Enrolled Courses
app.get("/my-courses", async (req, res) => {

    try {

        const studentEmail = req.query.email;

        // Find all enrollments of this student
        const enrollments = await Enrollment.find({ studentEmail });

        // Get all course IDs
        const courseIds = enrollments.map(enrollment => enrollment.courseId);

        // Find the course details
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

        await Course.deleteMany({});

        await Course.insertMany(courses);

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