require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Load specific keys
const apiKeys = [
  process.env.GEMINI_API_KEY_1,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
  process.env.GEMINI_API_KEY_4
].filter(Boolean);

if (apiKeys.length === 0) {
  console.error("No API keys found. Please set GEMINI_API_KEY_1, _2, and _3 in .env");
}

async function generateWithFallback(prompt) {
  let lastError;

  for (const key of apiKeys) {
    try {
      const genAI = new GoogleGenerativeAI(key);
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const result = await model.generateContent(prompt);
      return await result.response;
    } catch (error) {
      lastError = error;
      continue;
    }
  }

  throw lastError;
}

app.post('/api/generate-strategy', async (req, res) => {
  try {
    const { companyName, industry, targetAudience, productDescription, goal } = req.body;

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
2. Recommended marketing channels (online/offline)
3. Content ideas
4. Basic growth strategy
5. Key success metrics

Keep the response clear, structured, and easy to understand.
Avoid technical jargon.
Provide actionable suggestions suitable for a beginner-level startup.
    `;

    const response = await generateWithFallback(prompt);
    const strategy = response.text();

    res.json({ strategy });

  } catch (error) {
    console.error('Error handling request:', error);
    res.status(500).json({ error: error.message || 'Failed to generate strategy' });
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});