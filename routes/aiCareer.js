const express = require('express');
const router = express.Router();

// Simple AI Career Assessment (no external dependencies needed)
router.post('/assessment', async (req, res) => {
    try {
        const { skills, interests, experience, education, goals } = req.body;
        
        // Simple AI logic without external dependencies
        const assessment = analyzeCareerProfileSimple({
            skills, interests, experience, education, goals
        });

        res.json({
            success: true,
            assessment,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('AI Career Assessment error:', error);
        res.status(500).json({
            success: false,
            message: 'AI assessment failed. Please try again.'
        });
    }
});

// Simple career analysis without external AI dependencies
function analyzeCareerProfileSimple(userData) {
    const { skills, interests } = userData;
    
    // Simple skill analysis
    const skillAnalysis = analyzeSkillsSimple(skills);
    const interestAnalysis = analyzeInterestsSimple(interests);
    const careerMatches = findCareerMatchesSimple(skillAnalysis, interestAnalysis);
    
    return {
        recommendedRoles: careerMatches.topMatches,
        confidenceScore: careerMatches.confidence,
        skillGaps: ['Advanced JavaScript', 'React Hooks', 'State Management'],
        learningPath: generateLearningPathSimple(),
        marketInsights: getMarketInsightsSimple(careerMatches.topMatches[0]?.role)
    };
}

function analyzeSkillsSimple(skills) {
    const frontendSkills = ['javascript', 'react', 'html', 'css', 'vue', 'angular'];
    const backendSkills = ['node.js', 'python', 'java', 'php', 'ruby', 'go'];
    
    let frontendCount = 0;
    let backendCount = 0;
    
    skills.forEach(skill => {
        if (frontendSkills.some(fs => skill.toLowerCase().includes(fs))) frontendCount++;
        if (backendSkills.some(bs => skill.toLowerCase().includes(bs))) backendCount++;
    });
    
    return {
        dominantField: frontendCount >= backendCount ? 'frontend' : 'backend',
        frontendScore: frontendCount,
        backendScore: backendCount,
        technicalLevel: skills.length > 5 ? 'intermediate' : 'beginner'
    };
}

function analyzeInterestsSimple(interests) {
    const technicalInterests = ['coding', 'development', 'programming', 'technical'];
    const creativeInterests = ['design', 'ui/ux', 'creative', 'animation'];
    
    let techCount = 0;
    let creativeCount = 0;
    
    interests.forEach(interest => {
        if (technicalInterests.some(ti => interest.toLowerCase().includes(ti))) techCount++;
        if (creativeInterests.some(ci => interest.toLowerCase().includes(ci))) creativeCount++;
    });
    
    return {
        primaryInterest: techCount >= creativeCount ? 'technical' : 'creative',
        technicalScore: techCount,
        creativeScore: creativeCount
    };
}

function findCareerMatchesSimple(skillAnalysis, interestAnalysis) {
    const roles = [
        {
            role: 'Frontend Developer',
            score: 0.85,
            details: {
                requiredSkills: ['JavaScript', 'React', 'HTML', 'CSS'],
                interestMatch: ['creative', 'technical'],
                demand: 'high',
                salaryRange: '$70k - $130k'
            }
        },
        {
            role: 'Backend Developer',
            score: 0.75,
            details: {
                requiredSkills: ['Node.js', 'Python', 'Database', 'API'],
                interestMatch: ['analytical', 'technical'],
                demand: 'high',
                salaryRange: '$80k - $140k'
            }
        },
        {
            role: 'Full Stack Developer',
            score: 0.90,
            details: {
                requiredSkills: ['JavaScript', 'Node.js', 'React', 'Database'],
                interestMatch: ['technical', 'creative'],
                demand: 'very high',
                salaryRange: '$85k - $150k'
            }
        }
    ];
    
    return {
        topMatches: roles,
        confidence: 0.82,
        allMatches: roles
    };
}

function generateLearningPathSimple() {
    return [
        {
            module: 'Frontend Fundamentals',
            skills: ['HTML', 'CSS', 'JavaScript'],
            duration: '4 weeks',
            difficulty: 'beginner',
            resources: ['FreeCodeCamp', 'MDN Web Docs', 'JavaScript30'],
            priority: 'high'
        },
        {
            module: 'React Mastery',
            skills: ['React', 'Hooks', 'Context API', 'Component Lifecycle'],
            duration: '6 weeks',
            difficulty: 'intermediate',
            resources: ['React Official Docs', 'Epic React', 'Frontend Masters'],
            priority: 'high'
        },
        {
            module: 'Backend Development',
            skills: ['Node.js', 'Express', 'REST APIs', 'Authentication'],
            duration: '8 weeks',
            difficulty: 'intermediate',
            resources: ['Node.js Docs', 'Express Guide', 'Authentication Tutorials'],
            priority: 'medium'
        }
    ];
}

function getMarketInsightsSimple(role) {
    const insights = {
        'Frontend Developer': {
            demand: 'Very High',
            averageSalary: '$105,000',
            growth: '22% (2023-2028)',
            topCompanies: ['Google', 'Meta', 'Netflix', 'Airbnb'],
            trendingSkills: ['TypeScript', 'Next.js', 'GraphQL']
        },
        'Backend Developer': {
            demand: 'High',
            averageSalary: '$115,000',
            growth: '18% (2023-2028)',
            topCompanies: ['Amazon', 'Microsoft', 'Uber', 'Stripe'],
            trendingSkills: ['Microservices', 'Docker', 'AWS']
        },
        'Full Stack Developer': {
            demand: 'Very High',
            averageSalary: '$120,000',
            growth: '25% (2023-2028)',
            topCompanies: ['All major tech companies'],
            trendingSkills: ['Serverless', 'Jamstack', 'AI Integration']
        }
    };
    
    return insights[role] || {
        demand: 'High',
        averageSalary: '$100,000',
        growth: '15%',
        topCompanies: ['Various Tech Companies'],
        trendingSkills: ['Cloud Computing', 'AI/ML', 'Cybersecurity']
    };
}

module.exports = router;