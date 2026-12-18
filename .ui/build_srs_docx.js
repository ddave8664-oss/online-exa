// Builds BHU_ExamPortal_SRS_v1.0.docx (OOXML) without external dependencies.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const OUT = path.join(__dirname, "..", "BHU_ExamPortal_SRS_v1.0.docx");

// ---------- content model ----------
// block types: title, subtitle, h1, h2, h3, p, bullet, num, table, pagebreak, kv
const C = [];
const title = (t) => C.push({ t: "title", text: t });
const subtitle = (t) => C.push({ t: "subtitle", text: t });
const h1 = (t) => C.push({ t: "h1", text: t });
const h2 = (t) => C.push({ t: "h2", text: t });
const h3 = (t) => C.push({ t: "h3", text: t });
const p = (t) => C.push({ t: "p", text: t });
const b = (t) => C.push({ t: "bullet", text: t });
const n = (t) => C.push({ t: "num", text: t });
const tbl = (rows) => C.push({ t: "table", rows });
const brk = () => C.push({ t: "pagebreak" });

// ---------- document content ----------
title("BHU ExamPortal");
title("SOFTWARE REQUIREMENTS SPECIFICATION");
subtitle("BHU ExamPortal – Online Examination Portal");

C.push({ t: "h1", text: "Document Information" });
tbl([
  ["Project", "BHU ExamPortal – Online Examination Portal"],
  ["Institution", "Bule Hora University"],
  ["Document Version", "1.0"],
  ["Date", "November 18, 2026"],
  ["Technology Stack", "HTML5, CSS3, JavaScript, Node.js, Express, SQLite"],
  ["Purpose", "Prepared as the initial requirements baseline for the BHU ExamPortal project."],
]);
brk();

h1("1. INTRODUCTION");
h2("1.1 Purpose");
p("The purpose of this Software Requirements Specification (SRS) is to define the functional and non-functional requirements of BHU ExamPortal. BHU ExamPortal is a web-based Online Examination Portal designed to help Bule Hora University teachers create and manage examinations, allow students to take timed, supervised online exams, and provide administrators with tools to manage accounts, monitor activity, and oversee the entire examination process through a centralized dashboard.");
p("This document describes the system objectives, scope, users, functional requirements, non-functional requirements, interfaces, constraints, assumptions, and acceptance criteria. It serves as a reference for system analysis, design, development, testing, and evaluation.");
h2("1.2 Project Overview");
p("BHU ExamPortal provides a centralized digital platform for conducting examinations within Bule Hora University. It supports user registration and role-based access (student, teacher, administrator), course management, a question bank with multiple question types, exam creation with configurable timing and access control, secure exam delivery with anti-cheating measures, automatic grading of objective questions, manual grading of essay questions, result publication with detailed per-question analysis, and live monitoring of ongoing exams.");
p("The system manages the entire digital examination lifecycle from question authoring to result publication. It does not replace the university's official academic records system in its first version.");
h2("1.3 Problem Statement");
p("In a university environment, conducting examinations on paper requires printing, physical distribution, manual invigilation, manual marking, and secure storage of scripts. These processes are slow, resource-intensive, hard to audit, and difficult to scale. Delays in marking and result publication also reduce feedback quality for students. BHU ExamPortal proposes a centralized platform that organizes question banks, delivers timed and proctored online exams, automates grading where possible, and provides structured administrative oversight.");
p("The actual examination practices, regulations, and infrastructure of Bule Hora University must be investigated before they are presented as verified institutional facts.");
h2("1.4 General Objective");
p("To design and develop a secure, user-friendly, and centralized web-based online examination management system that enables Bule Hora University students and staff to create, conduct, grade, and review examinations through an organized role-based process.");
h2("1.5 Specific Objectives");
b("Study and analyze existing examination practices and requirements at Bule Hora University.");
b("Identify the requirements of students, teachers, and authorized administrators.");
b("Design a centralized database for managing users, courses, question banks, exams, attempts, and results.");
b("Develop secure user authentication and role-based access control.");
b("Implement course and user management (including bulk account creation).");
b("Implement a question bank supporting multiple question types.");
b("Develop exam creation with timing, access codes, shuffling, and scheduling.");
b("Implement secure exam delivery with server-side timing, autosave, and anti-cheating measures.");
b("Implement automatic grading for objective questions and a grading inbox for essays.");
b("Provide dashboards, result analytics, CSV export, and administrative reports.");
b("Protect users' personal information and examination data.");
b("Test the system for functionality, usability, security, and reliability.");
h2("1.6 Intended Audience");
b("Project developers and supervisors.");
b("Academic evaluators.");
b("System analysts and designers.");
b("Database developers and software testers.");
b("Relevant university representatives (registrar, instructors, ICT staff).");
h2("1.7 Definitions and Acronyms");
tbl([
  ["Term", "Definition"],
  ["SRS", "Software Requirements Specification"],
  ["BHU", "Bule Hora University"],
  ["ExamPortal", "Online Examination Portal"],
  ["User", "Registered student, teacher, or staff member"],
  ["Administrator", "Authorized person who manages the system"],
  ["Exam", "A configured set of questions delivered within a time window"],
  ["Attempt", "A single student's sitting of an exam"],
  ["Question Bank", "Reusable repository of questions per course"],
  ["MCQ", "Multiple Choice Question"],
  ["RBAC", "Role-Based Access Control"],
  ["SPA", "Single Page Application"],
  ["API", "Application Programming Interface"],
  ["CSV", "Comma-Separated Values"],
  ["WAL", "Write-Ahead Logging (SQLite journal mode)"],
]);

h1("2. OVERALL DESCRIPTION");
h2("2.1 Product Perspective");
p("BHU ExamPortal is a standalone web-based information management system. Users access it through a modern web browser. The frontend is a single-page application built with HTML5, CSS3, and JavaScript; the backend is a Node.js/Express application; and persistent storage is provided by SQLite (with JSON-file storage for configuration data).");
b("User authentication and role management (student, teacher, administrator).");
b("Course management and enrollment.");
b("Question bank management with multiple question types.");
b("Exam creation, configuration, scheduling, and delivery.");
b("Server-side exam timing, autosave, and anti-cheating monitoring.");
b("Automatic grading and manual essay grading.");
b("Results, per-question analytics, and CSV export.");
b("Live exam monitoring with webcam proctor snapshots.");
b("User, teacher, and administrator dashboards with notifications.");
h2("2.2 Product Functions");
b("User registration (admin-controlled or self sign-up when enabled), login, logout, and role management.");
b("Bulk creation of student accounts and per-course enrollment.");
b("Question bank authoring: MCQ, multiple-response, true/false, short-text, and essay questions.");
b("Exam builder with random question subsets, shuffling, access codes, and open/close deadlines.");
b("Timed exam delivery with per-student time adjustment, autosave, and auto-submit.");
b("Webcam proctor snapshots and tab-leave violation tracking with warnings and forced submission.");
b("Automatic grading of objective questions; essay grading inbox with marks and comments.");
b("Result pages with score rings, pass/fail status, and per-question review with correct answers.");
b("Live monitoring view of in-progress attempts for teachers.");
b("CSV export of results and administrative summaries.");
b("Announcements/notices and dashboard notifications.");
b("Database backup download for administrators.");
h2("2.3 User Classes and Characteristics");
h3("2.3.1 Student");
p("A registered student who uses the platform to take examinations and review results.");
b("Log in and view personal dashboard and notices.");
b("Enroll in or be assigned to courses.");
b("Take scheduled exams within their time window using an access code when required.");
b("View results, scores, and per-question feedback (when released by the teacher).");
h3("2.3.2 Teacher");
p("An instructor who creates courses, manages question banks, builds and schedules exams, monitors live exams, grades essays, and publishes results.");
b("Create and manage courses and enroll students.");
b("Author and organize question banks by course.");
b("Create exams with timing, access codes, shuffling, and random subsets.");
b("Monitor ongoing exams live and review proctor snapshots.");
b("Grade essay questions and release results.");
b("View per-question analysis and export results to CSV.");
h3("2.3.3 Administrator");
p("An authorized person responsible for system-wide management and oversight.");
b("Create and manage user accounts (including bulk creation) and assign roles.");
b("Configure portal settings (site name, defaults, sign-up policy, sign-up code).");
b("View system-wide statistics and all results.");
b("Post announcements and manage notices.");
b("Download database backups and review important administrative activity.");
h2("2.4 Operating Environment");
tbl([
  ["Component", "Technology"],
  ["Frontend", "HTML5"],
  ["Styling", "CSS3"],
  ["Client-side scripting", "JavaScript (Single Page Application)"],
  ["Backend", "Node.js with Express"],
  ["Database", "SQLite (WAL mode) with JSON file storage"],
  ["Browser", "Modern web browsers"],
  ["Server", "Node.js runtime server"],
  ["Operating environment", "Windows or Linux server environment"],
]);
h2("2.5 Design and Implementation Constraints");
b("Frontend shall use HTML5, CSS3, and JavaScript; backend shall use Node.js/Express; SQLite shall provide persistent storage.");
b("The system shall operate as a web application and shall not require a native mobile application in its first version.");
b("Exam timing and authorization shall be enforced on the server side.");
b("Passwords shall be stored only as salted hashes (scrypt).");
b("Administrative access shall be restricted to authorized accounts.");
b("Webcam snapshots are stored locally on the server and are accessible only to authorized staff.");
b("Integration with the university student information system is not required in the first version.");
h2("2.6 User Documentation");
b("User guide for login, taking exams, and reviewing results.");
b("Teacher guide for courses, question banks, exam creation, monitoring, and grading.");
b("Administrator guide for account management, settings, and backups.");
b("Technical documentation for system structure and database.");
b("Installation and configuration instructions.");
h2("2.7 Assumptions and Dependencies");
b("Students and staff can access the application through a web browser on a device with a stable internet connection.");
b("Students taking proctored exams have a webcam-enabled device and grant camera permission.");
b("Teachers can provide reasonably accurate questions, marks, and schedules.");
b("An authorized administrator will manage accounts and system settings.");
b("The university will determine examination policies, pass marks, and retake rules.");
b("A server capable of running Node.js is available for deployment.");

h1("3. SYSTEM SCOPE");
h2("3.1 In-Scope Features");
b("User authentication; student, teacher, and administrator accounts; role-based access control.");
b("Admin-controlled account creation plus optional self sign-up with optional sign-up code.");
b("Bulk account creation from pasted lists and per-course enrollment.");
b("Course management with assigned teachers and enrolled students.");
b("Question bank with MCQ, multiple-response, true/false, short-text, and essay questions.");
b("Exam builder with timing, access codes, question shuffling, random subsets, and open/close scheduling.");
b("Timed exam delivery with server-side countdown, per-student time adjustment, and autosave.");
b("Anti-cheating measures: tab-leave detection with warnings and forced submission; webcam proctor snapshots stored per attempt.");
b("Automatic grading of objective questions and manual grading inbox for essays.");
b("Results with score visualization, pass/fail status, per-question analysis, and CSV export.");
b("Live monitoring of in-progress attempts for teachers.");
b("Dashboards for students, teachers, and administrators; notices and announcements; database backup.");
h2("3.2 Out-of-Scope Features");
b("Native Android or iOS applications.");
b("AI-based automatic essay grading or AI proctoring analysis.");
b("Integration with the university student information system or national identity databases.");
b("Online payments or fee management.");
b("Real-time video streaming of exam sessions (snapshots only, not continuous video).");
b("Offline exam delivery or LAN-only mode.");
p("These features may be considered in future versions.");

h1("4. FUNCTIONAL REQUIREMENTS");
p("Functional requirements describe the services and operations that the system must provide.");
h2("4.1 User Registration and Authentication");
n("FR-01: The system shall allow new users to be created with a full name, username, password, and role.");
n("FR-02: The system shall support administrator-controlled account creation, including bulk creation of accounts from a pasted list (name, username, password per line).");
n("FR-03: When enabled by an administrator, the system shall allow self-registration of student accounts.");
n("FR-04: Self-registration shall be rate-limited per IP address (e.g., a maximum of 10 registrations per hour).");
n("FR-05: The system shall support an optional sign-up code required during self-registration.");
n("FR-06: Usernames shall match a safe pattern (letters, digits, dot, underscore, hyphen; 3–30 characters).");
n("FR-07: Passwords shall be at least 6 characters long and stored only as salted scrypt hashes.");
n("FR-08: The system shall prevent duplicate usernames at registration time.");
n("FR-09: The system shall allow registered users to log in using valid credentials and reject invalid credentials.");
n("FR-10: The system shall maintain authenticated sessions and allow secure logout.");
n("FR-11: The initial administrator account shall be created through a controlled process using a configured or default password that must be changed after first login.");
h2("4.2 Role-Based Access Control");
n("FR-12: The system shall support three account roles: Student, Teacher, and Administrator.");
n("FR-13: Students shall access only student functions (dashboard, exams, results).");
n("FR-14: Teachers shall access course, question bank, exam, monitoring, and grading functions.");
n("FR-15: Administrators shall access user management, settings, notices, statistics, and backups.");
n("FR-16: The system shall prevent users from accessing functions of other roles.");
n("FR-17: The system shall verify authorization on the server side before every protected operation.");
h2("4.3 User and Course Management");
n("FR-18: Administrators shall be able to list, search, and filter all user accounts.");
n("FR-19: Administrators shall be able to edit user details and reset passwords.");
n("FR-20: The system shall provide dashboard statistics: total users, exams, attempts, and results (administrator) and per-course counts (teacher).");
n("FR-21: Teachers shall be able to create courses with a name, code, and description.");
n("FR-22: Teachers shall be able to enroll and unenroll students in their courses by selecting from existing accounts.");
n("FR-23: Courses shall display their assigned teacher and enrolled student roster.");
h2("4.4 Question Bank");
n("FR-24: Teachers shall be able to create questions per course with a prompt, question type, and mark.");
n("FR-25: Supported question types shall include single-answer MCQ, multiple-response, true/false, short text, and essay.");
n("FR-26: MCQ and multiple-response questions shall store options and designate the correct option(s).");
n("FR-27: Short-text questions shall store an accepted answer (case-insensitive matching).");
n("FR-28: Essay questions shall store a model answer or grading guidance and maximum mark.");
n("FR-29: Teachers shall be able to edit, delete, and filter questions by course, type, and search text.");
h2("4.5 Exam Creation and Configuration");
n("FR-30: Teachers shall be able to create exams linked to a course with a title, instructions, duration, and total marks.");
n("FR-31: Exams shall support adding questions from the course question bank or entering them directly.");
n("FR-32: The system shall support picking a random subset of questions (e.g., N of M) so each attempt may receive different questions.");
n("FR-33: Teachers shall be able to shuffle questions and options per attempt.");
n("FR-34: Exams shall support an optional access code required to start the exam.");
n("FR-35: Exams shall support optional open and close times (opensAt / closesAt) controlling availability.");
n("FR-36: Teachers shall be able to configure defaults inherited from portal settings (duration, pass mark, shuffling, answer visibility).");
n("FR-37: Teachers shall be able to edit, publish, unpublish, and delete their exams.");
h2("4.6 Exam Delivery and Taking");
n("FR-38: The system shall present enrolled students with their available exams within the open/close window.");
n("FR-39: A student shall start an exam by entering the access code when one is configured.");
n("FR-40: The system shall create an attempt record associated with the student, exam, and selected questions.");
n("FR-41: The server shall enforce the time limit and compute the remaining time; per-student time adjustments (extra minutes) shall be supported before or during the exam.");
n("FR-42: The exam screen shall show a countdown timer that submits automatically when time expires.");
n("FR-43: The system shall autosave the student's answers periodically and on navigation.");
n("FR-44: Students shall navigate between questions and see a palette indicating answered/unanswered questions.");
n("FR-45: The system shall record violations when the student leaves the exam tab, show warnings, and force-submit after a configured number of violations (e.g., three).");
n("FR-46: When proctoring is enabled, the system shall capture webcam snapshots at intervals during the exam and store them against the attempt.");
n("FR-47: The system shall prevent a student from starting an exam when it is closed, when the deadline has passed, or when not enrolled.");
n("FR-48: The system shall prevent students from accessing an exam after final submission.");
h2("4.7 Grading");
n("FR-49: The system shall automatically grade objective questions (MCQ, multiple-response, true/false, short text) on submission.");
n("FR-50: Multiple-response questions shall be scored only when the selected set exactly matches the correct set.");
n("FR-51: The system shall compute the percentage and pass/fail status using the exam pass mark.");
n("FR-52: Essay questions shall be queued in a grading inbox for the teacher.");
n("FR-53: Teachers shall be able to award marks and optionally comments per essay question and finalize grading.");
n("FR-54: When configured, the system shall allow a teacher to reset a student's attempt so the student can retake the exam.");
n("FR-55: The system shall keep grading decisions associated with the responsible teacher and timestamp.");
h2("4.8 Results, Analytics, and Export");
n("FR-56: Students shall view their own results, including score, percentage, pass/fail status, and per-question review when answers are released.");
n("FR-57: Teachers shall view per-exam results with per-question analysis (correct rates per question).");
n("FR-58: The system shall display a distribution summary of scores per exam.");
n("FR-59: Teachers and administrators shall be able to export results to CSV.");
n("FR-60: The system shall record the submission time and duration of each attempt.");
h2("4.9 Live Monitoring and Anti-Cheating");
n("FR-61: Teachers shall be able to view all in-progress attempts for their exams, including elapsed time and answered counts.");
n("FR-62: Teachers shall be able to view the proctor snapshots captured for an attempt.");
n("FR-63: The system shall record and display tab-leave violations per attempt.");
n("FR-64: The system shall force-submit an attempt after the configured violation threshold is reached.");
n("FR-65: Webcam snapshots shall be stored only on the server and shall not be publicly accessible.");
h2("4.10 Notifications and Announcements");
n("FR-66: Administrators shall be able to post, edit, and delete announcements visible to all users.");
n("FR-67: Users shall see recent notices on their dashboards.");
n("FR-68: The system shall notify students of newly published exams on their dashboard.");
h2("4.11 Administration and Settings");
n("FR-69: Administrators shall be able to configure portal settings: site name, default exam duration, default pass mark, default shuffling, answer visibility, self sign-up toggle, and sign-up code.");
n("FR-70: Administrators shall be able to download a full database backup file.");
n("FR-71: The system shall record important administrative actions (user creation, exam decisions, grading) for review.");
n("FR-72: The public configuration endpoint shall expose only non-sensitive settings (site name, sign-up availability).");

h1("5. NON-FUNCTIONAL REQUIREMENTS");
p("Non-functional requirements define the quality attributes and operational expectations of BHU ExamPortal. The measurable values below are proposed project targets and should be tested and adjusted according to the development and hosting environment.");
h2("5.1 Security");
n("NFR-01: The system shall store passwords using salted scrypt hashing; plain-text passwords shall never be stored.");
n("NFR-02: The system shall use server-side authorization checks for all protected API operations.");
n("NFR-03: The system shall parameterize all database queries (prepared statements) to prevent SQL injection.");
n("NFR-04: The system shall validate and sanitize all user-submitted input on the server.");
n("NFR-05: Session tokens shall be random, unguessable values transmitted via a custom header and validated per request.");
n("NFR-06: Webcam snapshots and exam content shall be protected from unauthorized access.");
n("NFR-07: Self-registration shall be rate-limited to prevent abuse.");
n("NFR-08: The system shall reject executable or non-image uploads where file upload features exist.");
n("NFR-09: Security-sensitive operations (login, registration, grading, backup) shall be restricted by role.");
n("NFR-10: Sensitive configuration values (e.g., admin seed password) shall be configurable via environment variables.");
h2("5.2 Usability");
n("NFR-11: The user interface shall be clean, responsive, and consistent across student, teacher, and administrator views.");
n("NFR-12: The system shall support light and dark themes with a persistent user preference.");
n("NFR-13: Forms shall show clear validation messages near the affected fields.");
n("NFR-14: The exam interface shall remain usable on screen widths down to approximately 360 pixels.");
n("NFR-15: Important actions shall provide immediate feedback (loading states, toasts, confirmation dialogs).");
h2("5.3 Performance");
n("NFR-16: Standard dashboard and list pages shall load within 2 seconds on a typical campus network.");
n("NFR-17: Exam start and answer autosave operations shall complete within 1 second under normal load.");
n("NFR-18: The system shall support at least 100 concurrent students taking exams on modest server hardware.");
n("NFR-19: Exported CSV files shall be generated within 5 seconds for up to 10,000 result rows.");
h2("5.4 Reliability");
n("NFR-20: Answers shall be autosaved so that a browser crash or disconnect loses at most the last autosave interval of work.");
n("NFR-21: The system shall auto-submit an attempt when its timer expires, even if the student is disconnected.");
n("NFR-22: The database shall use SQLite WAL mode to reduce corruption risk and improve concurrent read performance.");
n("NFR-23: The server shall restart cleanly and resume normal operation after an unexpected shutdown.");
h2("5.5 Availability");
n("NFR-24: The system shall be available during scheduled examination windows as long as the hosting server is running.");
n("NFR-25: Scheduled maintenance shall avoid announced examination windows.");
h2("5.6 Maintainability");
n("NFR-26: The codebase shall be modular, with clear separation between server routes, data access, and frontend views.");
n("NFR-27: The frontend shall be a documented single-page application assembled from clearly separated modules.");
n("NFR-28: Server-side code shall pass syntax and lint checks without errors.");
h2("5.7 Compatibility");
n("NFR-29: The system shall function in the current versions of Chrome, Edge, and Firefox.");
n("NFR-30: The frontend shall not depend on browser plugins or native extensions.");
n("NFR-31: The exam runner shall require camera permission only when proctoring is enabled for that exam.");
h2("5.8 Privacy");
n("NFR-32: The system shall collect only the personal information required for examination management.");
n("NFR-33: Webcam snapshots shall be retained only as long as needed for proctoring review and shall be accessible only to authorized staff.");
n("NFR-34: The system shall not publicly display student results or grades; results are visible only to the student, their teachers, and administrators.");

h1("6. EXTERNAL INTERFACES");
h2("6.1 User Interface");
p("The system provides a single-page application with the following principal screens:");
b("Login screen (username/password, theme toggle, sign-up link when enabled).");
b("Self sign-up screen (full name, username, password, optional sign-up code).");
b("Student dashboard: available exams, upcoming deadlines, recent results, notices.");
b("Exam runner: question display, options, essay textarea, palette, timer, autosave indicator, violation warnings.");
b("Result screen: score ring, pass/fail badge, per-question review with correct answers (when released).");
b("Teacher dashboard: courses, question bank, exams, grading inbox, live monitoring, results and analytics.");
b("Exam builder: questions, timing, access code, scheduling, shuffling and random subset options.");
b("Administrator dashboard: users, bulk creation, enrollment, statistics, notices, settings, backup.");
h2("6.2 Hardware Interfaces");
b("Student device: standard PC, laptop, tablet, or smartphone with a modern browser.");
b("Webcam: required only for exams with proctoring enabled.");
b("Server: a machine capable of running Node.js with sufficient storage for the SQLite database and snapshot files.");
h2("6.3 Software Interfaces");
b("Node.js runtime with the Express web framework.");
b("SQLite database engine operating in WAL mode.");
b("JSON file storage for server-side configuration data.");
b("Standard browser APIs used by the frontend: Fetch, LocalStorage (theme preference), getUserMedia (webcam).");
h2("6.4 Communication Interfaces");
b("HTTP/HTTPS between browser and server; JSON request and response bodies for all API operations.");
b("Session token exchanged via a custom request header after login.");
b("Webcam snapshots transmitted from the browser to the server during proctored exams.");

h1("7. DATABASE REQUIREMENTS");
h2("7.1 Principal Data Entities");
tbl([
  ["Entity", "Key Attributes", "Description"],
  ["User", "id, name, username, password hash, role", "Students, teachers, and administrators"],
  ["Session", "token, user id, created time", "In-memory authenticated sessions"],
  ["Course", "id, name, code, teacher id, student ids", "Courses with enrollment rosters"],
  ["Question", "id, course id, type, prompt, options, answer, mark", "Question bank entries"],
  ["Exam", "id, course id, title, duration, pass mark, access code, opensAt, closesAt, flags", "Exam definitions with configuration"],
  ["Attempt", "id, exam id, student id, answers, status, started/submitted times, violations", "Per-student exam sittings"],
  ["Result", "attempt id, score, percentage, status", "Finalized attempt outcomes"],
  ["Snapshot", "attempt id, image, captured time", "Webcam proctor images stored in SQLite"],
  ["Notice", "id, title, body, date", "Announcements shown on dashboards"],
  ["Settings", "site name, defaults, sign-up policy", "Portal-wide configuration"],
]);
h2("7.2 Integrity and Constraints");
b("Usernames shall be unique across all accounts.");
b("Attempts shall reference a valid exam and student and shall be unique per retake cycle.");
b("Results shall be derived from a submitted or graded attempt only.");
b("Foreign relationships (course–teacher, exam–course, attempt–exam) shall be enforced by the application layer.");
b("All queries involving user input shall use prepared statements.");

h1("8. BUSINESS RULES");
n("BR-01: A user shall hold exactly one role: Student, Teacher, or Administrator.");
n("BR-02: A student may attempt an exam only while it is within its open/close window and the student is enrolled in the exam's course.");
n("BR-03: An access code shall be required to start an exam only when configured by the teacher.");
n("BR-04: An attempt shall be scored automatically on submission; essay components remain pending until graded.");
n("BR-05: A retake is allowed only after a teacher resets the student's previous attempt.");
n("BR-06: Results shall be released to students only when the teacher enables answer visibility or publishes the outcome.");
n("BR-07: Pass mark, duration, and shuffling defaults come from portal settings but may be overridden per exam.");
n("BR-08: Administrative functions shall be restricted to administrator accounts, and grading to the owning teacher (or an administrator).");
n("BR-09: Forced submission shall occur automatically when the server-side timer expires or the violation threshold is reached.");
n("BR-10: Only the student, their course teachers, and administrators may view a given student's result.");

h1("9. STATUS DEFINITIONS");
tbl([
  ["Status", "Applies To", "Meaning"],
  ["in_progress", "Attempt", "The attempt has started and has not yet been submitted"],
  ["submitted", "Attempt", "The attempt was submitted by the student, timer, or violation rule"],
  ["graded", "Attempt/Result", "All components (including essays) have been marked and finalized"],
  ["published", "Exam", "The exam is visible and available to enrolled students within its window"],
  ["pending_grading", "Attempt", "Objective parts are scored; essay answers await teacher grading"],
  ["passed / failed", "Result", "Final outcome computed against the exam pass mark"],
]);

h1("10. USE CASE SUMMARY");
h2("10.1 Use Case List");
tbl([
  ["ID", "Use Case", "Primary Actor"],
  ["UC-01", "Log in / log out", "All users"],
  ["UC-02", "Create accounts (single / bulk)", "Administrator"],
  ["UC-03", "Self-register (when enabled)", "Student"],
  ["UC-04", "Manage courses and enrollment", "Teacher"],
  ["UC-05", "Manage question bank", "Teacher"],
  ["UC-06", "Create and schedule an exam", "Teacher"],
  ["UC-07", "Take an exam (timed, proctored)", "Student"],
  ["UC-08", "Monitor live attempts", "Teacher"],
  ["UC-09", "Grade essays and finalize results", "Teacher"],
  ["UC-10", "View results and analytics", "Student / Teacher / Administrator"],
  ["UC-11", "Export results (CSV)", "Teacher / Administrator"],
  ["UC-12", "Configure portal settings and backup", "Administrator"],
  ["UC-13", "Post announcements", "Administrator"],
]);
h2("10.2 Detailed Flow – UC-07 Take an Exam");
p("Main Flow:");
n("The student logs in and opens the dashboard.");
n("The student selects an available exam and enters the access code if required.");
n("The server validates enrollment, the exam window, and any previous completed attempt.");
n("The server creates an attempt, selects/shuffles questions, and returns the exam with the server-computed end time.");
n("The student answers questions while the client autosaves and displays the countdown.");
n("If proctoring is enabled, snapshots are captured at intervals; tab-leave events add warnings.");
n("The student submits, or the server auto-submits at time expiry or after the violation threshold.");
n("Objective answers are graded immediately; essays are queued for the teacher.");
n("Postcondition: the attempt is recorded as submitted or graded, and the result is visible per the release rules.");
p("Alternative Flows:");
b("Invalid access code: the exam does not start and an error is displayed.");
b("Disconnected browser: the last autosaved answers are retained and the attempt is auto-submitted at expiry.");
b("Exam closed: the student is informed that the exam is no longer available.");
h2("10.3 Detailed Flow – UC-06 Create and Schedule an Exam");
p("Main Flow:");
n("The teacher opens the exam builder and selects a course.");
n("The teacher enters the title, instructions, duration, and pass mark (defaults pre-filled).");
n("The teacher adds questions from the bank or creates new ones, optionally enabling random subsets and shuffling.");
n("The teacher sets an access code and open/close times, then publishes the exam.");
n("Postcondition: enrolled students see the exam within its window and can start it with the code.");
h2("10.4 Detailed Flow – UC-09 Grade Essays and Finalize Results");
p("Main Flow:");
n("The teacher opens the grading inbox and selects an attempt pending grading.");
n("The teacher reviews each essay answer against the model guidance, awards marks, and adds comments.");
n("The teacher finalizes grading; the system computes the final score and pass/fail status.");
n("Postcondition: the result is marked graded and becomes visible to the student according to release settings.");

h1("11. ACCEPTANCE CRITERIA");
n("AC-01: A student can register (or be created), log in, and see only student functions.");
n("AC-02: An administrator can bulk-create accounts and enroll them into a course.");
n("AC-03: A teacher can create a course, add at least all five question types to the bank, and build an exam with timing, access code, and scheduling.");
n("AC-04: An enrolled student can start the exam with the access code, answer questions, and be auto-submitted at time expiry, with autosaved answers retained.");
n("AC-05: Tab-leave warnings appear, and a third violation force-submits the attempt.");
n("AC-06: Objective questions are graded automatically with correct percentage and pass/fail status; essays appear in the grading inbox and can be marked, updating the final result.");
n("AC-07: Students see results and per-question review only when answers are released.");
n("AC-08: Teachers can monitor in-progress attempts and view webcam snapshots for proctored exams.");
n("AC-09: Results export produces a correct CSV file for an exam.");
n("AC-10: An administrator can change settings (including disabling self sign-up and setting a sign-up code), and the login screen reflects the change without exposing sensitive settings publicly.");
n("AC-11: The administrator can download a database backup file.");
n("AC-12: No page shows console errors during the above flows, and role boundaries hold (a student cannot call teacher or admin APIs).");

h1("12. LIMITATIONS");
b("The system requires a stable internet connection; it does not support fully offline exams.");
b("Proctoring is snapshot-based and cannot guarantee the same level of invigilation as a physical exam hall.");
b("The system does not integrate with the university's official student records in this version.")
b("Self sign-up, if enabled, relies on a sign-up code or rate limiting rather than verified institutional email.");
b("Scalability beyond a single server is out of scope for the first version.");

h1("13. FUTURE ENHANCEMENTS");
b("Mobile applications for students and teachers.");
b("AI-assisted essay scoring suggestions and anomaly-based proctoring alerts.");
b("Integration with the university student information system for automatic enrollment.");
b("Plagiarism detection for essay answers.");
b("Question import/export packages and shared public question banks.");
b("Multi-server deployment and load balancing for large cohorts.");

h1("14. OPEN ISSUES");
b("Whether university email addresses or other identity verification should be required for self sign-up.")
b("The final retention policy for webcam snapshots and archived attempts.")
b("The official examination and retake policy to encode as defaults.")
b("Hosting environment and HTTPS certificate arrangement for production deployment.");
b("The default administrator password policy for first deployment.");

h1("15. CONCLUSION");
p("This Software Requirements Specification defines a complete, testable requirements baseline for the BHU ExamPortal Online Examination Portal. It mirrors the structure of established SRS practice: introduction and objectives, overall description, scope, functional requirements FR-01 through FR-72, non-functional requirements NFR-01 through NFR-34, external interfaces, database requirements, business rules, status definitions, use cases, acceptance criteria, limitations, future enhancements, and open issues.");
p("The specified system provides Bule Hora University with a secure, centralized platform for authoring questions, delivering timed and proctored examinations, grading objectively and consistently, and publishing actionable results, while protecting student data and enforcing clear role-based responsibilities. The requirements in this document should guide design, implementation, testing, and final evaluation of the system.");

// ---------- OOXML generation ----------
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function runXml(text, opts = {}) {
  const rPr = [];
  if (opts.bold) rPr.push("<w:b/>");
  if (opts.italic) rPr.push("<w:i/>");
  const sz = opts.size ? `<w:sz w:val="${opts.size}"/><w:szCs w:val="${opts.size}"/>` : "";
  if (sz) rPr.push(sz);
  if (opts.color) rPr.push(`<w:color w:val="${opts.color}"/>`);
  const rPrXml = rPr.length ? `<w:rPr>${rPr.join("")}</w:rPr>` : "";
  const lines = esc(text).split("\n");
  const runs = lines.map((ln, i) => `${i ? '<w:br/>' : ""}<w:t xml:space="preserve">${ln}</w:t>`);
  return `<w:r>${rPrXml}${runs.join("")}</w:r>`;
}

function para(text, style, extra = {}) {
  const pPr = style ? `<w:pPr><w:pStyle w:val="${style}"/>${extra.keepNext ? "<w:keepNext/>" : ""}</w:pPr>` : (extra.keepNext ? "<w:pPr><w:keepNext/></w:pPr>" : "");
  return `<w:p>${pPr}${runXml(text, extra)}</w:p>`;
}

function bulletPara(text) {
  return `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:ind w:left="567" w:hanging="284"/></w:pPr>${runXml("•  " + text)}</w:p>`;
}

function numPara(text) {
  return `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:ind w:left="567"/></w:pPr>${runXml(text)}</w:p>`;
}

function cellXml(text, bold) {
  return `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr>` +
    `<w:p><w:pPr><w:spacing w:after="40"/></w:pPr>${runXml(text, { bold })}</w:p></w:tc>`;
}

function tableXml(rows) {
  const borders =
    '<w:tblBorders>' +
    ["top", "left", "bottom", "right", "insideH", "insideV"].map((e) => `<w:${e} w:val="single" w:sz="4" w:space="0" w:color="9CA3AF"/>`).join("") +
    "</w:tblBorders>";
  let xml = `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="0" w:type="auto"/>${borders}</w:tblPr>`;
  rows.forEach((row, ri) => {
    xml += "<w:tr>" + row.map((c) => cellXml(c, ri === 0)).join("") + "</w:tr>";
  });
  return xml + "</w:tbl>" + para("", null);
}

function pageBreak() {
  return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
}

const body = [];
for (const blk of C) {
  switch (blk.t) {
    case "title": body.push(para(blk.text, "Title", { keepNext: true })); break;
    case "subtitle": body.push(para(blk.text, "Subtitle")); break;
    case "h1": body.push(para(blk.text, "Heading1", { keepNext: true })); break;
    case "h2": body.push(para(blk.text, "Heading2", { keepNext: true })); break;
    case "h3": body.push(para(blk.text, "Heading3", { keepNext: true })); break;
    case "p": body.push(para(blk.text, "Normal")); break;
    case "bullet": body.push(bulletPara(blk.text)); break;
    case "num": body.push(numPara(blk.text)); break;
    case "table": body.push(tableXml(blk.rows)); break;
    case "pagebreak": body.push(pageBreak()); break;
  }
}

const sectPr =
  '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>';
const documentXml =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
  body.join("") + sectPr + "</w:body></w:document>";

const stylesXml =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
  '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault></w:styles>' +
  '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="160" w:line="276" w:lineRule="auto"/></w:pPr></w:style>' +
  '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:jc w:val="center"/><w:spacing w:before="240" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="56"/><w:szCs w:val="56"/><w:color w:val="0E7C6B"/></w:rPr></w:style>' +
  '<w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:jc w:val="center"/><w:spacing w:after="360"/></w:pPr><w:rPr><w:sz w:val="28"/><w:szCs w:val="28"/><w:color w:val="64748B"/></w:rPr></w:style>' +
  '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="30"/><w:szCs w:val="30"/><w:color w:val="0E7C6B"/></w:rPr></w:style>' +
  '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/><w:szCs w:val="26"/><w:color w:val="0E7C6B"/></w:rPr></w:style>' +
  '<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="23"/><w:szCs w:val="23"/><w:color w:val="33415C"/></w:rPr></w:style>' +
  '<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="80"/></w:pPr></w:style>' +
  '<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:basedOn w:val="TableNormal"/><w:uiPriority w:val="59"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
  "</w:styles>";

const contentTypes =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
  '<Default Extension="xml" ContentType="application/xml"/>' +
  '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
  '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
  '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
  '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
  "</Types>";

const rels =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
  '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
  '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
  "</Relationships>";

const docRels =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
  "</Relationships>";

const coreXml =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
  "<dc:title>BHU ExamPortal – Software Requirements Specification</dc:title>" +
  "<dc:subject>Online Examination Portal</dc:subject>" +
  "<dc:creator>BHU ExamPortal Team</dc:creator>" +
  '<dcterms:created xsi:type="dcterms:W3CDTF">2026-11-18T00:00:00Z</dcterms:created>' +
  '<dcterms:modified xsi:type="dcterms:W3CDTF">2026-11-18T00:00:00Z</dcterms:modified>' +
  "</cp:coreProperties>";

const appXml =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">' +
  "<Application>BHU ExamPortal SRS Generator</Application>" +
  "</Properties>";

// ---------- minimal ZIP writer ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function dosDateTime(d = new Date()) {
  const time = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((d.getSeconds() / 2) & 31);
  const date = (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
  return { time, date };
}
function zip(entries) {
  const chunks = [];
  const central = [];
  let offset = 0;
  const { time, date } = dosDateTime();
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, "utf8");
    const data = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data, "utf8");
    const comp = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 flag
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    chunks.push(local, nameBuf, comp);
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0x0800, 8);
    cd.writeUInt16LE(8, 10);
    cd.writeUInt16LE(time, 12);
    cd.writeUInt16LE(date, 14);
    cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(comp.length, 20);
    cd.writeUInt32LE(data.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt32LE(offset, 42);
    central.push(Buffer.concat([cd, nameBuf]));
    offset += 30 + nameBuf.length + comp.length;
  }
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, centralBuf, end]);
}

const docx = zip([
  { name: "[Content_Types].xml", data: contentTypes },
  { name: "_rels/.rels", data: rels },
  { name: "word/document.xml", data: documentXml },
  { name: "word/styles.xml", data: stylesXml },
  { name: "word/_rels/document.xml.rels", data: docRels },
  { name: "docProps/core.xml", data: coreXml },
  { name: "docProps/app.xml", data: appXml },
]);

fs.writeFileSync(OUT, docx);
console.log("Saved:", OUT, docx.length, "bytes");
