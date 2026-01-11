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

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

const apiKeys = [
  process.env.GEMINI_API_KEY_1,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
  process.env.GEMINI_API_KEY_4].filter(Boolean);

if (apiKeys.length === 0) {
  console.error("No Gemini API keys found in .env");
}
async function generateWithFallback(prompt) {
  let lastError;

  for (let i = 0; i < apiKeys.length; i++) {
    try {
      const genAI = new GoogleGenerativeAI(apiKeys[i]);
      const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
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

6. 4-Week Content Calendar (Fallback Template)
| Week | Day | Platform | Content Idea | Caption Hook |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Mon | Instagram | Product Showcase | "Meet the future of ${industry}..." |
| 1 | Wed | LinkedIn | Industry Insight | "Did you know that..." |
| 1 | Fri | Email | Weekly Newsletter | "Your weekly digest is here!" |
| 2 | Tue | Twitter/X | User Testimonial | "See what our users say..." |
| 2 | Thu | Blog | Detailed Guide | "How to master..." |
| 3 | Mon | Instagram | Behind the Scenes | "A day in the life at ${companyName}" |
| 4 | Fri | LinkedIn | Weekly Wrap-up | "Key takeaways from this week" |

*Note: This is a rule-based suggestion generated because our AI models are currently busy.*
`
}

app.post("/api/generate-strategy", async (req, res) => {
  const { companyName, industry, targetAudience, productDescription, goal, tone, platforms } =
    req.body;

  const platformText = platforms && platforms.length > 0
    ? `Focus ONLY on these marketing platforms: ${platforms.join(', ')}.`
    : "Recommend the best marketing channels for this business.";
  const toneText = tone ? `Use a ${tone} tone of voice.` : "Use a professional tone of voice.";
  const prompt = `You are a professional digital marketing expert.
Generate a comprehensive marketing strategy for a company based on the following details:

Company Name: ${companyName}
Industry: ${industry}
Target Audience: ${targetAudience}
Product or Service Description: ${productDescription}
Primary Goal: ${goal}
Tone of Voice: ${toneText}
Platform Constraints: ${platformText}

The marketing strategy should include the following sections:
1. Target Customer Profile
2. Recommended Marketing Channels
3. Content Ideas
4. Basic Growth Strategy
5. Key Success Metrics
6. 4-Week Content Calendar (Table format)

IMPORTANT: Format the response in valid Markdown. 
- Use ### for section headers.
- Use bullet points for lists.
- bold key terms.
- For Section 6, create a Markdown table with columns: | Week | Day | Platform | Content Idea | Caption Hook |.
- Keep the tone professional but easy to read.
- Do NOT use code blocks (no \`\`\`). Just return the markdown text.
`
  let strategyContent;
  let source
  try {
    strategyContent = await generateWithFallback(prompt);
    source = 'gemini-ai';
  } catch (error) {
    console.warn("All Gemini keys failed. Using fallback.");
    console.error("Last error encountered:", error);
    strategyContent = getFallbackStrategy(companyName, industry, targetAudience, productDescription, goal);
    source = 'fallback';
  }
  try {
    const newStrategy = new Strategy({
      companyName,
      industry,
      targetAudience,
      productDescription,
      goal,
      tone: tone || 'Professional',
      platforms: platforms || [],
      strategyContent,
      source
    })
    await newStrategy.save();
  } catch (dbError) {
    console.error('Error saving to database:', dbError)
  }
  res.json({
    strategy: strategyContent,
    source,
  });
});

app.get("/api/strategies", async (req, res) => {
  try {
    const strategies = await Strategy.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('companyName createdAt strategyContent industry');
    res.json(strategies);
  } catch (error) {
    console.error("Error fetching strategies:", error);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

app.delete("/api/strategies/:id", async (req, res) => {
  try {
    await Strategy.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});