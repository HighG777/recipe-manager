# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Recipe Manager is a React-based web application that uses Claude AI to scale recipes and generate organized grocery lists. The application features a client-server architecture where the frontend communicates with a Node.js backend that handles Claude API calls.

## Architecture

### Frontend (React + Vite)
- **Framework**: React 19.2.0 with Vite as the build tool
- **Styling**: Tailwind CSS for utility-first styling
- **Component Structure**: Single-component architecture in `src/App.jsx`
- **State Management**: React hooks (useState) for local component state
- **Key Features**:
  - Recipe scaling with serving size adjustments
  - Recipe search functionality
  - Grocery list generation organized by category
  - File upload support for recipe imports

### Backend (Express + Anthropic SDK)
- **Location**: `server/` directory
- **Framework**: Express.js with ES modules
- **API Integration**: Anthropic SDK (@anthropic-ai/sdk v0.32.1)
- **Model**: claude-sonnet-4-20250514
- **Environment**: Requires `ANTHROPIC_API_KEY` in `.env` file
- **CORS**: Enabled for local development (frontend on port 5173, backend on port 3001)

### Key Architectural Patterns
- **API Proxy Pattern**: Backend server acts as a proxy to the Anthropic API, keeping the API key secure and not exposed to the frontend
- **JSON Response Cleaning**: Both frontend functions (`scaleRecipe` and `searchRecipes`) clean Claude's responses by removing markdown code blocks before parsing JSON
- **Structured Prompts**: Claude is given strict JSON schema requirements to ensure consistent, parseable responses

## Development Commands

### Frontend Development
```bash
# Install dependencies
npm install

# Start development server (runs on http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Backend Development
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file with your Anthropic API key
echo "ANTHROPIC_API_KEY=your-key-here" > .env

# Start backend server (runs on http://localhost:3001)
npm start
```

### Running the Full Application
You need to run both the frontend and backend simultaneously:
1. Terminal 1: `npm run dev` (in project root)
2. Terminal 2: `cd server && npm start`

## Environment Configuration

### Frontend
No environment variables required. API endpoint is hardcoded to `http://localhost:3001/api/claude` in `src/App.jsx`.

### Backend
Required in `server/.env`:
```
ANTHROPIC_API_KEY=sk-ant-xxxxx
```

## Important Implementation Details

### API Communication Pattern
The frontend makes POST requests to the backend at `/api/claude` with this structure:
```javascript
{
  max_tokens: number,
  messages: [{ role: "user", content: "..." }]
}
```

The backend forwards these to Anthropic's API and returns the response unchanged.

### JSON Response Handling
Claude responses may include markdown code blocks. The frontend strips these before parsing:
```javascript
responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
```

### Recipe Scaling Logic
The application asks Claude to:
1. Calculate scale factor from original servings to target servings
2. Apply this factor to all ingredient quantities
3. Verify calculations mathematically
4. Return structured JSON with scaled recipe and categorized grocery list

### Grocery List Categories
The app organizes ingredients into these categories:
- Produce
- Dairy
- Meat & Seafood
- Pantry
- Spices & Seasonings
- Other

## File Structure

```
recipe-manager/
├── src/
│   ├── App.jsx           # Main application component with all UI and logic
│   ├── App.css           # Component-specific styles
│   ├── index.css         # Global styles + Tailwind directives
│   ├── main.jsx          # React entry point
│   └── assets/           # Static assets
├── server/
│   ├── server.js         # Express server with Claude API proxy endpoint
│   ├── package.json      # Backend dependencies
│   └── .env              # API key (gitignored)
├── public/               # Static public assets
├── package.json          # Frontend dependencies
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind CSS configuration
├── postcss.config.js     # PostCSS configuration
└── eslint.config.js      # ESLint configuration
```

## Common Development Tasks

### Modifying Claude Prompts
Claude prompts are embedded in `src/App.jsx` in two functions:
- `scaleRecipe()` - Line ~40-74
- `searchRecipes()` - Line ~120-145

When modifying prompts, maintain the JSON schema format to avoid parsing errors.

### Changing the AI Model
Update the model in `server/server.js` line 22:
```javascript
model: 'claude-sonnet-4-20250514',
```

### Adjusting API Endpoints
If running on different ports or domains:
- Update frontend API calls in `src/App.jsx` lines 30 and 110
- Update backend port in `server/server.js` line 34
- Ensure CORS settings in `server/server.js` line 10 allow the frontend origin

### Adding New Grocery Categories
Update the JSON schema in the `scaleRecipe()` prompt in `src/App.jsx` and add rendering logic in the grocery list display section (lines 358-384).

## Security Notes

- API key is stored server-side only (never exposed to frontend)
- No authentication/authorization implemented (local development only)
- CORS is wide open for development (restrict for production)
- File uploads are client-side only (no server upload processing)
