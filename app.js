const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const path = require("path");
const bcrypt = require("bcryptjs");

const app = express();

// Remove CORS completely and use proper static file serving
app.use(express.static("public", {
  maxAge: '1d',
  setHeaders: (res, path) => {
    // Set proper content types for different file types
    if (path.endsWith('.css')) {
      res.setHeader('Content-Type', 'text/css');
    }
    if (path.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
    if (path.endsWith('.png')) {
      res.setHeader('Content-Type', 'image/png');
    }
    if (path.endsWith('.jpg') || path.endsWith('.jpeg')) {
      res.setHeader('Content-Type', 'image/jpeg');
    }
    if (path.endsWith('.svg')) {
      res.setHeader('Content-Type', 'image/svg+xml');
    }
  }
}));

// Serve node_modules for frontend dependencies (like Chart.js if needed)
app.use('/libs', express.static(path.join(__dirname, 'node_modules')));

// For development - permissive CSP
app.use((req, res, next) => {
  res.header(
    "Content-Security-Policy",
    "default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; " +
    "img-src * data: blob:; " +
    "style-src * 'unsafe-inline'; " +
    "font-src * data:; " +
    "script-src * 'unsafe-inline' 'unsafe-eval'; " +
    "connect-src * ws: wss:; " +
    "media-src * data: blob:; " +
    "worker-src * blob:;"
  );
  next();
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: "pathfinder-ai-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "lax",
    },
  })
);

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Database connection (optional - will work without MongoDB)
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/pathfinder-ai";

mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("✅ MongoDB connected successfully");
  })
  .catch((err) => {
    console.log("⚠️  MongoDB not available, using session storage");
    console.log("💡 To use MongoDB, make sure it's installed and running");
  });

// Make user available to all views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.currentPath = req.path;
  next();
});

// Demo users for session-based authentication
const demoUsers = {
  "student@example.com": {
    password: "password123",
    name: "Alex Johnson",
    role: "student",
    avatar: "AJ",
    profile: {
      university: "Stanford University",
      major: "Computer Science",
      graduationYear: 2024,
      skills: ["JavaScript", "React", "Node.js", "Python"],
      bio: "Passionate about full-stack development and AI",
      gpa: 3.8,
      interests: ["Web Development", "Machine Learning", "Open Source"],
    },
  },
  "alumni@example.com": {
    password: "password123",
    name: "Sarah Chen",
    role: "alumni",
    avatar: "SC",
    profile: {
      university: "MIT",
      major: "Computer Science",
      graduationYear: 2020,
      currentPosition: "Senior Frontend Engineer",
      company: "Google",
      skills: ["JavaScript", "React", "TypeScript", "Node.js", "AWS", "UI/UX"],
      bio: "Senior engineer at Google, passionate about mentoring and open source",
      experience: "4 years",
      specialization: "Frontend Architecture",
    },
  },
  "recruiter@example.com": {
    password: "password123",
    name: "Mike Rodriguez",
    role: "recruiter",
    avatar: "MR",
    profile: {
      company: "TechHire Solutions",
      currentPosition: "Talent Acquisition Manager",
      specialization: "Tech Recruitment",
      bio: "Helping connect talented developers with amazing opportunities",
    },
  },
};

// Routes
app.use("/", require("./routes/index"));
app.use("/auth", require("./routes/auth"));

// AI Career Guidance Routes with error handling
try {
  app.use("/api/ai", require("./routes/aiCareer"));
  console.log("✅ AI Career Guidance routes loaded");
} catch (error) {
  console.log("⚠️  AI Career Guidance routes not available:", error.message);
  // Create a simple fallback route
  const aiRouter = express.Router();

  aiRouter.post("/assessment", (req, res) => {
    res.json({
      success: true,
      assessment: {
        recommendedRoles: [
          {
            role: "Full Stack Developer",
            score: 0.85,
            details: {
              requiredSkills: ["JavaScript", "React", "Node.js", "Database"],
              interestMatch: ["technical", "creative"],
              demand: "very high",
              salaryRange: "$85k - $150k",
            },
          },
        ],
        confidenceScore: 0.82,
        skillGaps: ["Advanced JavaScript", "React Hooks", "State Management"],
        learningPath: [
          {
            module: "Frontend Fundamentals",
            skills: ["HTML", "CSS", "JavaScript"],
            duration: "4 weeks",
            difficulty: "beginner",
            resources: ["FreeCodeCamp", "MDN Web Docs"],
            priority: "high",
          },
        ],
        marketInsights: {
          demand: "Very High",
          averageSalary: "$105,000",
          growth: "22% (2023-2028)",
          topCompanies: ["Google", "Meta", "Netflix"],
          trendingSkills: ["TypeScript", "Next.js", "GraphQL"],
        },
      },
    });
  });

  app.use("/api/ai", aiRouter);
}

// Career Guidance Page Route
app.get("/career-guidance", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/auth/login");
  }
  res.render("career-guidance", {
    title: "AI Career Guidance - Pathfinder AI",
    user: req.session.user,
  });
});

// Features page
app.get("/features", (req, res) => {
  res.render("features", {
    title: "Features - Pathfinder AI",
    user: req.session.user || null
  });
});

// How it Works page
app.get("/how-it-works", (req, res) => {
  res.render("how-it-works", {
    title: "How Pathfinder AI Works - Smart Career Guidance",
    user: req.session.user || null
  });
});

// Recruiter-specific routes
app.get("/recruiter/dashboard", (req, res) => {
  if (!req.session.user || req.session.user.role !== "recruiter") {
    return res.redirect("/auth/login");
  }
  res.render("recruiter/dashboard", {
    title: "Recruiter Dashboard - Pathfinder AI",
    user: req.session.user,
  });
});

// API endpoint to get students for recruiter
app.get("/api/recruiter/students", (req, res) => {
  if (!req.session.user || req.session.user.role !== "recruiter") {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  res.json({
    success: true,
    students: generateDemoStudents(),
  });
});

// API endpoint to send job offer
app.post("/api/recruiter/send-offer", (req, res) => {
  if (!req.session.user || req.session.user.role !== "recruiter") {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const { studentId, jobTitle, company, salary, message } = req.body;

  // In a real app, you'd save this to database
  console.log(`Job offer sent to student ${studentId}:`, {
    jobTitle,
    company,
    salary,
    message,
    recruiter: req.session.user.name,
  });

  res.json({
    success: true,
    message: "Job offer sent successfully!",
  });
});

// Function to generate 50 demo students
function generateDemoStudents() {
  const universities = [
    "Stanford University",
    "MIT",
    "Harvard University",
    "Caltech",
    "Carnegie Mellon",
    "University of California, Berkeley",
    "University of Washington",
    "Georgia Tech",
    "University of Illinois Urbana-Champaign",
    "University of Michigan",
  ];

  const majors = [
    "Computer Science",
    "Software Engineering",
    "Data Science",
    "Computer Engineering",
    "Information Technology",
    "Cybersecurity",
    "Artificial Intelligence",
    "Web Development",
  ];

  const skills = [
    "JavaScript",
    "Python",
    "Java",
    "C++",
    "React",
    "Node.js",
    "TypeScript",
    "AWS",
    "Docker",
    "Kubernetes",
    "Machine Learning",
    "Data Analysis",
    "SQL",
    "MongoDB",
    "Git",
    "REST APIs",
    "GraphQL",
    "TensorFlow",
    "PyTorch",
    "UI/UX Design",
  ];

  const companies = [
    "Google",
    "Microsoft",
    "Amazon",
    "Meta",
    "Apple",
    "Netflix",
    "Twitter",
    "Uber",
    "Airbnb",
    "Stripe",
    "Salesforce",
    "Oracle",
    "IBM",
    "Intel",
    "Cisco",
  ];

  const firstNames = [
    "Alex",
    "Jordan",
    "Taylor",
    "Casey",
    "Morgan",
    "Riley",
    "Avery",
    "Quinn",
    "Blake",
    "Sage",
    "Rowan",
    "Peyton",
    "Dakota",
    "Skyler",
    "Hayden",
    "Jamie",
    "Cameron",
    "Drew",
    "Logan",
    "Emma",
    "Noah",
    "Olivia",
    "Liam",
    "Sophia",
    "Mason",
    "Ava",
    "Jacob",
    "Isabella",
    "Ethan",
    "Mia",
  ];

  const lastNames = [
    "Smith",
    "Johnson",
    "Williams",
    "Brown",
    "Jones",
    "Garcia",
    "Miller",
    "Davis",
    "Rodriguez",
    "Martinez",
    "Hernandez",
    "Lopez",
    "Gonzalez",
    "Wilson",
    "Anderson",
    "Thomas",
    "Taylor",
    "Moore",
    "Jackson",
    "Martin",
    "Lee",
    "Perez",
    "Thompson",
  ];

  const students = [];

  for (let i = 1; i <= 50; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const university =
      universities[Math.floor(Math.random() * universities.length)];
    const major = majors[Math.floor(Math.random() * majors.length)];

    // Generate random skills (3-6 skills per student)
    const studentSkills = [];
    const numSkills = Math.floor(Math.random() * 4) + 3; // 3-6 skills
    const availableSkills = [...skills];

    for (let j = 0; j < numSkills; j++) {
      if (availableSkills.length === 0) break;
      const skillIndex = Math.floor(Math.random() * availableSkills.length);
      studentSkills.push(availableSkills.splice(skillIndex, 1)[0]);
    }

    // Generate experience (internships)
    const internships = [];
    const numInternships = Math.floor(Math.random() * 3); // 0-2 internships
    for (let k = 0; k < numInternships; k++) {
      internships.push({
        company: companies[Math.floor(Math.random() * companies.length)],
        role: `${major} Intern`,
        duration: `${Math.floor(Math.random() * 6) + 3} months`,
      });
    }

    // Calculate score based on GPA and skills
    const gpa = (Math.random() * 0.7 + 3.0).toFixed(1); // 3.0 - 3.7
    const score = Math.floor(
      (parseFloat(gpa) - 3.0) * 100 +
        studentSkills.length * 10 +
        internships.length * 15
    );

    students.push({
      id: `student_${i}`,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@student.edu`,
      avatar: `${firstName[0]}${lastName[0]}`,
      university,
      major,
      gpa: parseFloat(gpa),
      graduationYear: 2024 + Math.floor(Math.random() * 2), // 2024 or 2025
      skills: studentSkills,
      internships,
      score: Math.max(500, Math.min(950, score)), // Score between 500-950
      location: `${
        ["San Francisco", "New York", "Seattle", "Boston", "Austin"][
          Math.floor(Math.random() * 5)
        ]
      }, USA`,
      bio: `Passionate ${major} student from ${university} with experience in ${studentSkills
        .slice(0, 2)
        .join(" and ")}.`,
      status: ["Available", "Open to offers", "Actively looking"][
        Math.floor(Math.random() * 3)
      ],
      projects: Math.floor(Math.random() * 5) + 1,
    });
  }

  // Sort by score descending
  return students.sort((a, b) => b.score - a.score);
}

// Login route (fallback if auth routes don't work)
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = demoUsers[email];
    if (user && user.password === password) {
      req.session.user = {
        id: Date.now().toString(),
        email: email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
        profile: user.profile,
        joined: new Date().toISOString(),
      };

      // Redirect based on role
      let redirectUrl = "/dashboard";
      if (user.role === "recruiter") {
        redirectUrl = "/recruiter/dashboard";
      }

      return res.json({
        success: true,
        message: "Login successful!",
        user: req.session.user,
        redirect: redirectUrl,
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// Register route (fallback)
app.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, university, major } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    if (demoUsers[email]) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    // Create new user (in a real app, you'd hash the password)
    const newUser = {
      id: Date.now().toString(),
      name: name,
      email: email,
      avatar: name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase(),
      role: role || "student",
      profile: {
        university: university || "",
        major: major || "",
        skills: [],
        bio: "",
      },
      joined: new Date().toISOString(),
    };

    req.session.user = newUser;

    res.json({
      success: true,
      message: "Registration successful!",
      user: newUser,
      redirect: "/dashboard",
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// Logout route
app.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ success: false, message: "Logout failed" });
    }
    res.json({
      success: true,
      message: "Logged out successfully",
      redirect: "/",
    });
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    mongodb:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// 404 Handler - MUST BE LAST ROUTE
app.use("*", (req, res) => {
  // Try to render 404 page, fallback to JSON if it doesn't exist
  try {
    res.status(404).render("404", {
      title: "Page Not Found - Pathfinder AI",
      user: req.session.user || null,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: "Page not found",
    });
  }
});

// Error handling middleware - FIXED VERSION
app.use((error, req, res, next) => {
  console.error("Application error:", error);

  // If it's an API request, return JSON
  if (
    req.xhr ||
    req.headers.accept.indexOf("json") > -1 ||
    req.path.startsWith("/api/")
  ) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }

  // Send simple HTML error page for all other cases
  res.status(500).send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Server Error - Pathfinder AI</title>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }
            .error-container {
                background: white;
                padding: 40px;
                border-radius: 20px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                text-align: center;
                max-width: 500px;
                width: 100%;
            }
            .error-icon {
                font-size: 4rem;
                color: #dc3545;
                margin-bottom: 20px;
            }
            h1 { 
                color: #dc3545; 
                margin-bottom: 15px;
                font-size: 2rem;
            }
            p {
                color: #666;
                margin-bottom: 25px;
                line-height: 1.6;
            }
            .btn {
                display: inline-block;
                background: #3b82f6;
                color: white;
                padding: 12px 30px;
                border-radius: 8px;
                text-decoration: none;
                font-weight: 600;
                transition: all 0.3s ease;
            }
            .btn:hover {
                background: #2563eb;
                transform: translateY(-2px);
            }
        </style>
    </head>
    <body>
        <div class="error-container">
            <div class="error-icon">⚠️</div>
            <h1>Server Error</h1>
            <p>Something went wrong on our end. Please try again later.</p>
            <a href="/" class="btn">Go Home</a>
        </div>
    </body>
    </html>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n🚀 Pathfinder AI Server started successfully!`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`🌐 Network: http://0.0.0.0:${PORT}`);
  console.log(`\n📋 Available Routes:`);
  console.log(`   🏠 Home: http://localhost:${PORT}/`);
  console.log(`   🔐 Login: http://localhost:${PORT}/auth/login`);
  console.log(`   📝 Register: http://localhost:${PORT}/auth/register`);
  console.log(`   📊 Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`   🗺️  Career Path: http://localhost:${PORT}/career-path`);
  console.log(`   🤖 AI Career Guide: http://localhost:${PORT}/career-guidance`);
  console.log(`   👔 Recruiter Dashboard: http://localhost:${PORT}/recruiter/dashboard`);
  console.log(`   💼 Jobs: http://localhost:${PORT}/jobs`);
  console.log(`   👥 Community: http://localhost:${PORT}/community`);
  console.log(`   ⚡ Features: http://localhost:${PORT}/features`);
  console.log(`   🔧 How It Works: http://localhost:${PORT}/how-it-works`);
  console.log(`\n🎯 Demo Accounts (use any):`);
  console.log("   👨‍🎓 Student: student@example.com / password123");
  console.log("   👩‍🎓 Alumni: alumni@example.com / password123");
  console.log("   👔 Recruiter: recruiter@example.com / password123");
  console.log("\n🔧 CORS has been removed - running in same-origin mode");
  console.log("🤖 AI Career Guidance system integrated");
  console.log("💡 Tip: If MongoDB is not installed, the app will work with session storage");
});