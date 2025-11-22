# 🍳 Recipe Manager App - Build Instructions

A sophisticated recipe scaling and grocery list generator powered by Claude AI.

## 📋 What You Need First

Before starting, install these on your computer:

1. **Node.js** (v16 or higher)
   - Download from: https://nodejs.org/
   - Choose the "LTS" (Long Term Support) version
   - After installing, restart your computer

2. **Code Editor** (Recommended: VS Code)
   - Download from: https://code.visualstudio.com/

3. **Terminal/Command Prompt**
   - Windows: Use Command Prompt or PowerShell
   - Mac: Use Terminal
   - Linux: Use your default terminal

---

## 🚀 Quick Start Guide

### Step 1: Create the Project

Open your terminal and run these commands one by one:

```bash
# Create a new React project
npm create vite@latest recipe-manager -- --template react

# Go into the project folder
cd recipe-manager

# Install the basic packages
npm install

# Install the icon library
npm install lucide-react

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer

# Initialize Tailwind
npx tailwindcss init -p
```

### Step 2: Replace Files

Now you need to replace 4 files in your project with the files I've provided:

**Copy these files from the provided package:**

1. **App.jsx** → Copy to `recipe-manager/src/App.jsx` (replace the existing file)
2. **App.css** → Copy to `recipe-manager/src/App.css` (replace the existing file)
3. **index.css** → Copy to `recipe-manager/src/index.css` (replace the existing file)
4. **tailwind.config.js** → Copy to `recipe-manager/tailwind.config.js` (replace the existing file)
5. **postcss.config.js** → Copy to `recipe-manager/postcss.config.js` (replace the existing file)

### Step 3: Run the App

Still in your terminal, inside the `recipe-manager` folder:

```bash
npm run dev
```

You'll see something like:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

**Open your browser and go to:** `http://localhost:5173/`

🎉 **Your app is now running!**

---

## 📁 Project Structure

After setup, your project should look like this:

```
recipe-manager/
├── node_modules/          (Created automatically - don't touch)
├── public/               
├── src/
│   ├── App.jsx           ✅ REPLACE WITH PROVIDED FILE
│   ├── App.css           ✅ REPLACE WITH PROVIDED FILE
│   ├── index.css         ✅ REPLACE WITH PROVIDED FILE
│   └── main.jsx          (Keep as is)
├── index.html            (Keep as is)
├── package.json          (Keep as is)
├── tailwind.config.js    ✅ REPLACE WITH PROVIDED FILE
├── postcss.config.js     ✅ REPLACE WITH PROVIDED FILE
└── vite.config.js        (Keep as is)
```

---

## 🎯 How to Use the App

### Scale a Recipe:

1. Click **"Scale Recipe"** tab
2. Upload a recipe file OR paste recipe text
3. Enter how many people you're cooking for
4. Enter the original recipe serving size
5. Click **"Scale Recipe & Generate Grocery List"**
6. Get your scaled recipe + organized grocery list!

### Find Recipes:

1. Click **"Find Recipes"** tab
2. Type what you want (e.g., "chocolate chip cookies")
3. Click the search button
4. Browse 5-star rated recipes
5. Click **"Use This Recipe"** to load it into the scaler

---

## 🛠️ Troubleshooting

### Problem: "npm is not recognized"
**Solution:** Install Node.js from nodejs.org and restart your computer

### Problem: Port 5173 is already in use
**Solution:** The app is already running! Check your browser, or run:
```bash
npm run dev -- --port 3000
```

### Problem: Styles don't look right
**Solution:** Make sure you:
1. Installed Tailwind: `npm install -D tailwindcss postcss autoprefixer`
2. Ran: `npx tailwindcss init -p`
3. Copied the `tailwind.config.js` file correctly
4. Copied the `index.css` file with the @tailwind directives
5. Restart the dev server (Ctrl+C, then `npm run dev`)

### Problem: App shows errors
**Solution:** 
1. Make sure all files are saved
2. Check file names match exactly (case-sensitive!)
3. Delete `node_modules` folder
4. Run `npm install` again
5. Run `npm run dev`

### Problem: "Cannot find module 'lucide-react'"
**Solution:** 
```bash
npm install lucide-react
```

---

## 🎨 Customization Ideas

Want to make it your own? Here are some easy tweaks:

### Change Colors:
In `tailwind.config.js`, modify the orange colors:
```javascript
colors: {
  orange: {
    600: '#your-color-here',
  }
}
```

### Change Title:
In `App.jsx`, find:
```javascript
<h1 className="text-3xl font-bold">Recipe Manager</h1>
```
And change "Recipe Manager" to anything you like!

### Add More Grocery Categories:
In the Claude prompt (inside `App.jsx`), add your category to the groceryList object.

---

## 📦 Build for Production

When you're ready to share your app:

```bash
npm run build
```

This creates a `dist/` folder with your production-ready app.

To test the production build:
```bash
npm run preview
```

---

## 🆘 Getting Help

### Check your Node version:
```bash
node --version
```
Should show v16.x.x or higher

### Check your npm version:
```bash
npm --version
```
Should show 7.x.x or higher

### Clear everything and start fresh:
```bash
# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall everything
npm install

# Run the app
npm run dev
```

---

## 📝 Files Provided in This Package

- ✅ `INSTRUCTIONS.md` - Quick setup guide
- ✅ `README.md` - This detailed guide
- ✅ `App.jsx` - Main application code
- ✅ `App.css` - Component styles
- ✅ `index.css` - Global styles with Tailwind
- ✅ `tailwind.config.js` - Tailwind configuration
- ✅ `postcss.config.js` - PostCSS configuration
- ✅ `sample-recipe.txt` - Test recipe to try

---

## 🎓 What This App Does

1. **Scales Recipes:** Converts ingredient amounts from any serving size to your desired serving size
2. **Verifies Math:** Claude double-checks all calculations for accuracy
3. **Generates Grocery Lists:** Organizes ingredients by category (Produce, Dairy, Meat, Pantry, etc.)
4. **Finds Recipes:** Searches for highly-rated recipes (5 stars) from the web
5. **Smart Interface:** Clean, modern design that works on all devices

---

## 💡 Tips for Best Results

- **Be specific with servings:** Use whole numbers (4, 6, 8) for easier scaling
- **Include units in recipes:** "2 cups flour" scales better than "2 flour"
- **Search clearly:** "Italian chicken pasta" works better than just "pasta"
- **Upload text files:** .txt or .md files work best for uploading

---

## 🚀 You're Ready!

Follow the Quick Start Guide above and you'll have your Recipe Manager running in minutes!

**Questions?** Check the Troubleshooting section or make sure all files are copied correctly.

Happy cooking! 👨‍🍳👩‍🍳