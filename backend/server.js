require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const mongoose = require('mongoose');
const Strategy = require('./models/Strategy');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));


const apiKeys = [
  process.env.GEMINI_API_KEY_1,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
  process.env.GEMINI_API_KEY_4
].filter(Boolean);

if (apiKeys.length === 0) {
  console.error("No Gemini API keys found in .env");
}

async function generateWithFallback(prompt) {
  let lastError;

  for (let i = 0; i < apiKeys.length; i++) {
    try {
      console.log(`Trying Gemini API Key #${i + 1}`);

      const genAI = new GoogleGenerativeAI(apiKeys[i]);
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.warn(`Key #${i + 1} failed`);
      lastError = error;
    }
  }

  throw lastError;
}

function getFallbackStrategy(companyName, industry, targetAudience, productDescription, goal) {
  let channels = "- Social Media (Instagram, Facebook)";
  if (industry.toLowerCase().includes('tech') || industry.toLowerCase().includes('b2b')) {
    channels = "- LinkedIn\n- Tech Blogs\n- Twitter/X";
  } else if (industry.toLowerCase().includes('fashion') || industry.toLowerCase().includes('food')) {
    channels = "- Instagram\n- TikTok\n- Pinterest";
  }

  return `
Marketing Strategy for ${companyName} (Fallback Mode - High Traffic)

Since our AI service is currently experiencing very high volume, we have generated this template strategy based on your inputs:

1. Target Audience Analysis:
Focus on: ${targetAudience}
User Needs: Solutions matching "${productDescription}"

2. Recommended Marketing Channels:
${channels}
- Email Newsletters
- SEO (Search Engine Optimization)

3. Content Strategy Ideas:
- "How-to" guides related to ${industry}
- Customer success stories/testimonials
- Behind-the-scenes look at ${companyName}
- Educational content about "${productDescription}"

4. Growth & Goals:
- Primary Goal: ${goal}
- Strategy: Maintain consistency in posting (3x/week) and engage with every comment.
- Iterate: Test different messages to see what resonates with ${targetAudience}.

5. Key Metrics to Watch:
- Website Conversion Rate
- Social Media Engagement (Likes, Shares)
- Monthly Active Users

*Note: This is a rule-based suggestion generated because our AI models are currently busy.*
`;
}

app.post("/api/generate-strategy", async (req, res) => {
  const { companyName, industry, targetAudience, productDescription, goal } =
    req.body;

  const prompt = `
You are a professional digital marketing expert.

Generate a simple and practical marketing strategy for a company based on the following details:

Company Name: ${companyName}
Industry: ${industry}
Target Audience: ${targetAudience}
Product or Service Description: ${productDescription}
Primary Goal: ${goal}

The marketing strategy should include:
1. Target customer profile
2. Recommended marketing channels
3. Content ideas
4. Basic growth strategy
5. Key success metrics

Keep the response clear and easy to understand.
Avoid technical jargon.
`;

  let strategyContent;
  let source;

  try {
    strategyContent = await generateWithFallback(prompt);
    source = 'gemini-ai';
  } catch (error) {
    console.warn("All Gemini keys failed. Using fallback.");
    strategyContent = getFallbackStrategy(companyName, industry, targetAudience, productDescription, goal);
    source = 'fallback';
  }

  // Save to MongoDB
  try {
    const newStrategy = new Strategy({
      companyName,
      industry,
      targetAudience,
      productDescription,
      goal,
      strategyContent,
      source
    });
    await newStrategy.save();
    console.log('Strategy saved to database');
  } catch (dbError) {
    console.error('Error saving to database:', dbError);
    // Don't fail the request if DB save fails
  }

  res.json({
    strategy: strategyContent,
    source,
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});