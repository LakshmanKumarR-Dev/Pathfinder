const natural = require("natural");

class AICareerGuide {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
  }

  async analyzeCareerProfile(userData) {
    const { skills, interests, experience, education, goals } = userData;

    const skillAnalysis = this.analyzeSkills(skills);
    const interestAnalysis = this.analyzeInterests(interests);
    const careerMatches = await this.findCareerMatches(
      skillAnalysis,
      interestAnalysis
    );
    const skillGaps = this.analyzeSkillGaps(
      careerMatches.topMatches[0]?.role,
      skills
    );

    return {
      recommendedRoles: careerMatches.topMatches,
      confidenceScore: careerMatches.confidence,
      skillGaps,
      learningPath: this.generateLearningPath(skillGaps, goals),
      marketInsights: await this.getMarketInsights(
        careerMatches.topMatches[0]?.role
      ),
    };
  }

  analyzeSkills(skills) {
    const skillCategories = {
      frontend: ["javascript", "react", "html", "css", "vue", "angular"],
      backend: ["node.js", "python", "java", "php", "ruby", "go"],
      database: ["mongodb", "mysql", "postgresql", "redis"],
      devops: ["docker", "kubernetes", "aws", "azure"],
      mobile: ["react native", "flutter", "swift", "kotlin"],
      ai_ml: ["python", "tensorflow", "pytorch", "machine learning"],
    };

    let categoryScores = {};
    let dominantCategory = "";
    let maxScore = 0;

    skills.forEach((skill) => {
      for (const [category, techs] of Object.entries(skillCategories)) {
        if (techs.some((tech) => skill.toLowerCase().includes(tech))) {
          categoryScores[category] = (categoryScores[category] || 0) + 1;
          if (categoryScores[category] > maxScore) {
            maxScore = categoryScores[category];
            dominantCategory = category;
          }
        }
      }
    });

    return {
      dominantField: dominantCategory,
      categoryScores,
      technicalLevel: this.calculateTechnicalLevel(skills),
      specialization: this.identifySpecialization(skills),
    };
  }

  analyzeInterests(interests) {
    const interestCategories = {
      creative: ["design", "ui/ux", "animation", "creative"],
      analytical: ["data", "analysis", "research", "analytics"],
      leadership: ["management", "leadership", "team", "coordination"],
      technical: ["coding", "development", "engineering", "technical"],
      business: ["entrepreneurship", "business", "startup", "strategy"],
    };

    let scores = {};
    interests.forEach((interest) => {
      for (const [category, keywords] of Object.entries(interestCategories)) {
        if (
          keywords.some((keyword) => interest.toLowerCase().includes(keyword))
        ) {
          scores[category] = (scores[category] || 0) + 1;
        }
      }
    });

    return {
      primaryInterest: Object.keys(scores).reduce(
        (a, b) => (scores[a] > scores[b] ? a : b),
        "technical"
      ),
      interestProfile: scores,
      personalityTraits: this.inferPersonalityTraits(interests),
    };
  }

  async findCareerMatches(skillAnalysis, interestAnalysis) {
    const careerRoles = {
      "Frontend Developer": {
        requiredSkills: ["javascript", "react", "html", "css"],
        interestMatch: ["creative", "technical"],
        demand: "high",
        salaryRange: "$70k - $130k",
      },
      "Backend Developer": {
        requiredSkills: ["node.js", "python", "database", "api"],
        interestMatch: ["analytical", "technical"],
        demand: "high",
        salaryRange: "$80k - $140k",
      },
      "Full Stack Developer": {
        requiredSkills: ["javascript", "node.js", "react", "database"],
        interestMatch: ["technical", "creative"],
        demand: "very high",
        salaryRange: "$85k - $150k",
      },
    };

    let matches = [];

    for (const [role, details] of Object.entries(careerRoles)) {
      const skillMatchScore = this.calculateSkillMatch(
        details.requiredSkills,
        skillAnalysis
      );
      const interestMatchScore = this.calculateInterestMatch(
        details.interestMatch,
        interestAnalysis
      );
      const overallScore = skillMatchScore * 0.6 + interestMatchScore * 0.4;

      if (overallScore > 0.3) {
        matches.push({
          role,
          score: overallScore,
          skillMatch: skillMatchScore,
          interestMatch: interestMatchScore,
          details,
        });
      }
    }

    matches.sort((a, b) => b.score - a.score);

    return {
      topMatches: matches.slice(0, 3),
      confidence: matches[0]?.score || 0,
      allMatches: matches,
    };
  }

  generateLearningPath(skillGaps, goals) {
    const learningModules = {
      "Frontend Fundamentals": {
        skills: ["HTML", "CSS", "JavaScript"],
        duration: "4 weeks",
        difficulty: "beginner",
        resources: ["FreeCodeCamp", "MDN Web Docs"],
      },
      "React Mastery": {
        skills: ["React", "Hooks", "Context API"],
        duration: "6 weeks",
        difficulty: "intermediate",
        resources: ["React Official Docs"],
      },
    };

    const recommendedPath = [];
    skillGaps.forEach((gap) => {
      for (const [module, details] of Object.entries(learningModules)) {
        if (
          details.skills.some((skill) =>
            gap.toLowerCase().includes(skill.toLowerCase())
          )
        ) {
          recommendedPath.push({
            module,
            ...details,
            priority: "high",
          });
        }
      }
    });

    return recommendedPath;
  }

  async getMarketInsights(role) {
    const marketData = {
      "Frontend Developer": {
        demand: "Very High",
        averageSalary: "$105,000",
        growth: "22% (2023-2028)",
        topCompanies: ["Google", "Meta", "Netflix"],
      },
      "Backend Developer": {
        demand: "High",
        averageSalary: "$115,000",
        growth: "18% (2023-2028)",
        topCompanies: ["Amazon", "Microsoft", "Uber"],
      },
    };

    return (
      marketData[role] || {
        demand: "High",
        averageSalary: "$100,000",
        growth: "15%",
        topCompanies: ["Various Tech Companies"],
      }
    );
  }

  calculateSkillMatch(requiredSkills, userSkills) {
    return 0.7; // Simplified for demo
  }

  calculateInterestMatch(requiredInterests, userInterests) {
    return 0.8; // Simplified for demo
  }

  calculateTechnicalLevel(skills) {
    return "intermediate";
  }

  identifySpecialization(skills) {
    return "Web Development";
  }

  inferPersonalityTraits(interests) {
    return ["analytical", "technical"];
  }

  analyzeSkillGaps(targetRole, currentSkills) {
    return ["Advanced JavaScript", "React Hooks", "State Management"];
  }
}

module.exports = new AICareerGuide();
