# Marketing Strategy Generator

A full-stack web application that leverages AI (Gemini) to generate comprehensive marketing strategies for businesses. Built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

-   **AI-Powered Strategy Generation**: Generates detailed marketing plans including target audience, channels, content ideas, and growth strategies.
-   **Customizable Inputs**: Tailor strategies based on company name, industry, tone, goal, and preferred platforms.
-   **History Management**: Save and review previously generated strategies.
-   **Export Options**: Download strategies as Markdown or PDF.
-   **Clean UI**: Modern, responsive interface built with React and Vite.

## Tech Stack

-   **Frontend**: React, Vite, CSS Modules
-   **Backend**: Node.js, Express.js
-   **Database**: MongoDB
-   **AI**: Google Gemini API

## Project Structure

```bash
marketing-strategy-generator/
├── backend/         # Express server and API routes
└── frontend/        # React client application
```

## Local Setup

1.  **Clone the repository**
    ```bash
    git clone <your-repo-url>
    cd marketing-strategy-generator
    ```

2.  **Backend Setup**
    ```bash
    cd backend
    npm install
    # Create .env file with:
    # MONGODB_URI=your_mongodb_connection_string
    # GEMINI_API_KEY_1=your_api_key
    npm start
    ```

3.  **Frontend Setup**
    ```bash
    cd ../frontend
    npm install
    # Create .env file with:
    # VITE_API_URL=http://localhost:3000
    npm run dev
    ```

## Deployment

### Backend (Render)
-   **Service**: Web Service
-   **Root Directory**: `backend`
-   **Build Command**: `npm install`
-   **Start Command**: `npm start`
-   **Environment Variables**: `MONGODB_URI`, `GEMINI_API_KEY_1`

### Frontend (Vercel)
-   **Framework**: Vite
-   **Root Directory**: `frontend`
-   **Build Command**: `npm run build`
-   **Environment Variables**: `VITE_API_URL` (Set to your deployed backend URL)
