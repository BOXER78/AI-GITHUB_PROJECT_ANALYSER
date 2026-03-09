# AI GitHub Project Analyzer

A professional developer tool that evaluates GitHub repositories for code quality, complexity, and security insights using the GitHub API and OpenAI.

![AI GitHub Project Analyzer](https://images.unsplash.com/photo-1618401471353-b98aadebc25b?auto=format&fit=crop&q=80&w=2000)

## Features

- **📊 Comprehensive Scoring**: Calculates Complexity, Quality, and Security scores based on repository metadata and static analysis.
- **🤖 AI Insights**: Generates project summaries and resume-ready bullet points using OpenAI GPT models.
- **📈 Visual Analytics**: Language distribution and commit activity charts using Recharts.
- **🛠️ Tech Stack Detection**: Automatically identifies frameworks and languages used.
- **✨ Modern UI**: Minimalist, high-performance dashboard inspired by Linear and Vercel.

## Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **Tailwind CSS**
- **Lucide React** (Icons)
- **Recharts** (Data Visualization)

### Backend
- **Node.js & Express**
- **GitHub REST API**
- **OpenAI API**
- **PostgreSQL** (Prisma ORM)

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- GitHub Personal Access Token
- OpenAI API Key

### Backend Setup
1. Navigate to `/backend`
2. Install dependencies: `npm install`
3. Create a `.env` file based on the template:
   ```env
   PORT=3001
   GITHUB_TOKEN=your_token
   OPENAI_API_KEY=your_key
   DATABASE_URL="postgresql://..."
   ```
4. Start the server: `npm run dev`

### Frontend Setup
1. Navigate to `/frontend`
2. Install dependencies: `npm install`
3. Start the application: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000)

## Architecture

```mermaid
graph TD
    User-->Frontend[Next.js App]
    Frontend-->Backend[Express API]
    Backend-->GitHub[GitHub API]
    Backend-->AI[OpenAI Service]
    Backend-->DB[PostgreSQL / Prisma]
```

## License
MIT
