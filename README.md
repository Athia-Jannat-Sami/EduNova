# EduNova – Smart Online Learning Platform

EduNova is a web-based online learning platform designed to make English language learning and IELTS preparation easier and more accessible. Students can explore courses, enroll in lessons, take quizzes, submit assignments, and track their learning progress. Teachers can review and grade student assignments through a teacher dashboard.

## Features

### Student Features
- Student registration and login.
- Secure password hashing using bcrypt.
- Server-side session-based authentication.
- Browse available English and IELTS courses.
- Enroll in courses.
- Access enrolled courses and lessons.
- Take course-based quizzes with server-side scoring.
- Submit assignments.
- View assignment results, marks, and teacher feedback.
- Track lesson progress.

### Teacher Features
- Teacher login and dashboard.
- View pending assignment submissions.
- Review student assignments.
- Provide marks and feedback.
- Update assignment status after grading.

## Available Courses

1. English Grammar Mastery
2. Daily Use English
3. IELTS Writing
4. IELTS Speaking
5. IELTS Reading
6. IELTS Listening
7. English Vocabulary Builder
8. Tongue Twisters
9. Kids English Learning

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript
- Bootstrap 5.3.7

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas
- Mongoose

**Security**
- bcrypt
- express-session

**Development Tools**
- Visual Studio Code
- Git and GitHub
- MongoDB Compass

## Project Structure

EduNova/
│
├── models/
│   ├── User.js
│   ├── Course.js
│   ├── Enrollment.js
│   └── AssignmentSubmission.js
│
├── css/
│   └── style.css
│
├── images/
│   └── hero.jpg
│
├── index.html
├── about.html
├── login.html
├── register.html
├── courses.html
├── my-courses.html
├── student-dashboard.html
├── teacher-dashboard.html
├── quiz.html
├── assignment.html
├── assignment-results.html
├── contact.html
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
├── .env
└── README.md

### Open the Application

Visit:
http://localhost:3000


## Authentication and Security

- Passwords are hashed using bcrypt.
- User authentication uses server-side sessions.
- Student and teacher access is controlled by user roles.
- Protected routes require authentication.

## Assignment Evaluation

- Objective assignments are automatically evaluated by the backend.
- Grammar assignments use basic automated evaluation.
- IELTS Writing and Speaking submissions can be reviewed and graded by teachers.
- Students can view their graded results and feedback.

## Database

EduNova uses MongoDB to store:

- User information
- Course information
- Student enrollments
- Lesson progress
- Assignment submissions and results

## Future Improvements

- Expand the course and quiz question banks.
- Improve automated assignment evaluation.
- Add more detailed learning analytics.
- Complete automated software testing.
- Expand teacher course and student management features.

## Project Information

**Project Name:** EduNova – Smart Online Learning Platform

**Project Type:** Web Programming Academic Project

**Department:** Computer Science and Engineering (CSE)

**University:** Metropolitan University, Sylhet

---

Developed as an academic project to support online English learning and IELTS preparation.
