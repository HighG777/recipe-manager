// App.jsx - Enhanced Multi-Recipe Version with Modern Design
import React, { useState } from 'react';
import {
  ChefHat, Upload, Search, Users, ShoppingCart, CheckCircle,
  Clock, Star, Plus, Trash2, Sparkles, UtensilsCrossed, X,
  ChevronDown, ChevronUp, Printer, Check, Square, CheckSquare
} from 'lucide-react';

// API URL from environment variables (falls back to localhost for development)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Animated cooking loader component
const CookingLoader = () => (
  <div className="flex items-center justify-center gap-3">
    <div className="relative">
      <UtensilsCrossed className="w-6 h-6 text-orange-500 animate-spin" />
      <Sparkles className="w-3 h-3 text-yellow-400 absolute -top-1 -right-1 animate-pulse" />
    </div>
    <span className="text-lg font-medium bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
      AI Chef is cooking...
    </span>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('scale');
  const [servings, setServings] = useState('');
  const [originalServings, setOriginalServings] = useState('');
  const [recipeText, setRecipeText] = useState('');
  const [recipeTitle, setRecipeTitle] = useState('');

  // Multi-recipe state
  const [recipeList, setRecipeList] = useState([]);
  const [currentRecipe, setCurrentRecipe] = useState(null);
  const [groceryList, setGroceryList] = useState(null);
  const [expandedRecipes, setExpandedRecipes] = useState({});

  // Print modal state
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [selectedRecipesToPrint, setSelectedRecipesToPrint] = useState({});

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null);

  // Scale individual recipe and add to list
  const addRecipeToList = async () => {
    if (!recipeText || !servings || !originalServings) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/claude`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          max_tokens: 4000,
          messages: [
            {
              role: "user",
              content: `You are a professional recipe scaling assistant. Scale this recipe from ${originalServings} servings to ${servings} servings.

Recipe:
${recipeText}

IMPORTANT: Return your response as valid JSON (no markdown, no backticks) in this exact format:
{
  "scaledRecipe": {
    "title": "recipe name",
    "servings": ${servings},
    "originalServings": ${originalServings},
    "ingredients": ["ingredient 1 with amount", "ingredient 2 with amount"],
    "instructions": ["step 1", "step 2"]
  }
}

DO NOT include any text before or after the JSON. Return ONLY the JSON object.`
            }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      let responseText = data.content[0].text;

      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      const result = JSON.parse(responseText);

      // Add to recipe list
      const newRecipe = {
        id: Date.now(),
        ...result.scaledRecipe,
        originalText: recipeText
      };

      setRecipeList([...recipeList, newRecipe]);
      setCurrentRecipe(newRecipe);

      // Clear form for next recipe
      setRecipeText('');
      setServings('');
      setOriginalServings('');
      setRecipeTitle('');
      setUploadedFile(null);

    } catch (error) {
      console.error('Error scaling recipe:', error);
      alert(`Error processing recipe: ${error.message}. Make sure the backend server is running!`);
    } finally {
      setLoading(false);
    }
  };

  // Generate combined grocery list from all recipes
  const generateCombinedGroceryList = async () => {
    if (recipeList.length === 0) {
      alert('Please add at least one recipe first');
      return;
    }

    setLoading(true);
    try {
      const recipesText = recipeList.map((recipe, index) =>
        `Recipe ${index + 1}: ${recipe.title}
Servings: ${recipe.servings}
Ingredients:
${recipe.ingredients.map(ing => `- ${ing}`).join('\n')}
`
      ).join('\n---\n\n');

      const response = await fetch(`${API_URL}/api/claude`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          max_tokens: 5000,
          messages: [
            {
              role: "user",
              content: `You are a professional meal planning assistant. I have multiple recipes and need you to create ONE combined grocery list.

IMPORTANT: When the same ingredient appears in multiple recipes, COMBINE the quantities.
For example:
- Recipe 1: "2 cups flour" + Recipe 2: "1 cup flour" = "3 cups flour" in the final list
- Recipe 1: "1 lb chicken" + Recipe 2: "8 oz chicken" = "1.5 lbs chicken" (convert and combine)

Here are my recipes:

${recipesText}

Return your response as valid JSON (no markdown, no backticks) in this format:
{
  "groceryList": {
    "Produce": ["item 1", "item 2"],
    "Dairy": ["item 1", "item 2"],
    "Meat & Seafood": ["item 1", "item 2"],
    "Pantry": ["item 1", "item 2"],
    "Spices & Seasonings": ["item 1", "item 2"],
    "Other": ["item 1", "item 2"]
  },
  "summary": {
    "totalRecipes": ${recipeList.length},
    "totalServings": ${recipeList.reduce((sum, r) => sum + parseInt(r.servings), 0)}
  }
}

DO NOT include any text before or after the JSON. Return ONLY the JSON object.`
            }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      let responseText = data.content[0].text;

      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      const result = JSON.parse(responseText);
      setGroceryList(result.groceryList);

    } catch (error) {
      console.error('Error generating grocery list:', error);
      alert(`Error generating grocery list: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Search for recipes using Claude
  const searchRecipes = async () => {
    if (!searchQuery) {
      alert('Please enter a search query');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/claude`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          max_tokens: 3000,
          messages: [
            {
              role: "user",
              content: `Find me 3-5 highly-rated recipes for: ${searchQuery}

Focus on recipes that are:
- Rated 5 stars or have excellent reviews
- Well-tested and popular
- From reputable cooking websites or chefs
- Include complete ingredient lists and clear instructions

Return your response as valid JSON (no markdown, no backticks) in this format:
{
  "recipes": [
    {
      "title": "Recipe Name",
      "source": "Website/Chef name",
      "rating": "5 stars",
      "servings": "number",
      "prepTime": "time",
      "ingredients": ["ingredient 1", "ingredient 2"],
      "instructions": ["step 1", "step 2"],
      "description": "Brief description"
    }
  ]
}

DO NOT include any text before or after the JSON. Return ONLY the JSON object.`
            }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      let responseText = data.content[0].text;

      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      const result = JSON.parse(responseText);
      setSearchResults(result.recipes || []);
    } catch (error) {
      console.error('Error searching recipes:', error);
      alert(`Error searching for recipes: ${error.message}. Make sure the backend server is running!`);
    } finally {
      setLoading(false);
    }
  };

  // Handle file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploadedFile(file);
    const reader = new FileReader();

    reader.onload = (e) => {
      setRecipeText(e.target.result);
      setActiveTab('scale');
    };

    reader.readAsText(file);
  };

  // Use a recipe from search results
  const useSearchedRecipe = (recipe) => {
    const recipeContent = `${recipe.title}

Servings: ${recipe.servings}

Ingredients:
${recipe.ingredients.map(ing => `- ${ing}`).join('\n')}

Instructions:
${recipe.instructions.map((inst, i) => `${i + 1}. ${inst}`).join('\n')}`;

    setRecipeText(recipeContent);
    setOriginalServings(recipe.servings);
    setRecipeTitle(recipe.title);
    setActiveTab('scale');
  };

  // Remove recipe from list
  const removeRecipe = (id) => {
    setRecipeList(recipeList.filter(r => r.id !== id));
    if (currentRecipe?.id === id) {
      setCurrentRecipe(null);
    }
  };

  // Clear all recipes
  const clearAllRecipes = () => {
    if (window.confirm('Are you sure you want to clear all recipes?')) {
      setRecipeList([]);
      setCurrentRecipe(null);
      setGroceryList(null);
    }
  };

  // Open print modal with all recipes selected by default
  const openPrintModal = () => {
    const allSelected = {};
    recipeList.forEach(recipe => {
      allSelected[recipe.id] = true;
    });
    setSelectedRecipesToPrint(allSelected);
    setShowPrintModal(true);
  };

  // Toggle recipe selection for printing
  const toggleRecipeSelection = (id) => {
    setSelectedRecipesToPrint(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Select all recipes for printing
  const selectAllRecipes = () => {
    const allSelected = {};
    recipeList.forEach(recipe => {
      allSelected[recipe.id] = true;
    });
    setSelectedRecipesToPrint(allSelected);
  };

  // Deselect all recipes
  const deselectAllRecipes = () => {
    setSelectedRecipesToPrint({});
  };

  // Print grocery list only
  const printGroceryList = () => {
    const printContent = `
      <html>
        <head>
          <title>Grocery List - AI Recipe Manager</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
            h1 { color: #ea580c; border-bottom: 2px solid #ea580c; padding-bottom: 10px; }
            h2 { color: #2563eb; margin-top: 20px; }
            .category { margin-bottom: 20px; break-inside: avoid; }
            .category h3 { background: #f0f9ff; padding: 8px 12px; border-left: 4px solid #2563eb; margin: 0 0 10px 0; }
            ul { margin: 0; padding-left: 20px; }
            li { margin: 5px 0; }
            .checkbox { display: inline-block; width: 14px; height: 14px; border: 1px solid #999; margin-right: 8px; }
            .header-info { color: #666; margin-bottom: 20px; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>🛒 Grocery List</h1>
          <p class="header-info">Combined from ${recipeList.length} recipe${recipeList.length !== 1 ? 's' : ''} | Generated by AI Recipe Manager</p>
          ${Object.entries(groceryList).map(([category, items]) =>
            items.length > 0 ? `
              <div class="category">
                <h3>${category}</h3>
                <ul>
                  ${items.map(item => `<li><span class="checkbox"></span>${item}</li>`).join('')}
                </ul>
              </div>
            ` : ''
          ).join('')}
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  // Print selected recipes
  const printSelectedRecipes = () => {
    const recipesToPrint = recipeList.filter(r => selectedRecipesToPrint[r.id]);

    if (recipesToPrint.length === 0) {
      alert('Please select at least one recipe to print');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Recipes - AI Recipe Manager</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
            h1 { color: #ea580c; border-bottom: 2px solid #ea580c; padding-bottom: 10px; }
            .recipe { margin-bottom: 30px; page-break-inside: avoid; border: 1px solid #ddd; padding: 20px; border-radius: 8px; }
            .recipe h2 { color: #16a34a; margin: 0 0 5px 0; }
            .recipe .servings { color: #666; margin-bottom: 15px; }
            .recipe h3 { color: #333; margin: 15px 0 10px 0; font-size: 14px; text-transform: uppercase; }
            .recipe ul, .recipe ol { margin: 0; padding-left: 20px; }
            .recipe li { margin: 5px 0; }
            .header-info { color: #666; margin-bottom: 20px; }
            @media print { body { padding: 0; } .recipe { border: 1px solid #ccc; } }
          </style>
        </head>
        <body>
          <h1>🍳 My Recipes</h1>
          <p class="header-info">${recipesToPrint.length} recipe${recipesToPrint.length !== 1 ? 's' : ''} | Generated by AI Recipe Manager</p>
          ${recipesToPrint.map((recipe, index) => `
            <div class="recipe">
              <h2>${index + 1}. ${recipe.title}</h2>
              <p class="servings">Scaled for <strong>${recipe.servings} servings</strong></p>
              <h3>Ingredients</h3>
              <ul>
                ${recipe.ingredients.map(ing => `<li>${ing}</li>`).join('')}
              </ul>
              ${recipe.instructions ? `
                <h3>Instructions</h3>
                <ol>
                  ${recipe.instructions.map(inst => `<li>${inst}</li>`).join('')}
                </ol>
              ` : ''}
            </div>
          `).join('')}
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 p-4 pb-12">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header with AI branding */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-6 border-2 border-orange-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-200/30 to-amber-200/30 rounded-full blur-3xl -z-0"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-3">
              <div className="relative">
                <ChefHat className="w-10 h-10 text-orange-600" />
                <Sparkles className="w-4 h-4 text-amber-500 absolute -top-1 -right-1 animate-pulse" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent">
                  AI Recipe Manager
                </h1>
                <p className="text-sm text-orange-600 font-medium flex items-center gap-1 mt-1">
                  <Sparkles className="w-3 h-3" />
                  Powered by Claude AI
                </p>
              </div>
            </div>
            <p className="text-gray-600 text-lg">Scale multiple recipes perfectly and generate smart grocery lists</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-3xl shadow-xl mb-6 border-2 border-orange-100">
          <div className="flex border-b-2 border-orange-100">
            <button
              onClick={() => setActiveTab('scale')}
              className={`flex-1 py-5 px-6 font-semibold transition-all duration-200 rounded-t-3xl relative ${
                activeTab === 'scale'
                  ? 'text-orange-600 bg-gradient-to-br from-orange-50 to-amber-50'
                  : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50/50'
              }`}
            >
              {activeTab === 'scale' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>
              )}
              <Users className="w-5 h-5 inline mr-2" />
              Scale Recipes
              {recipeList.length > 0 && (
                <span className="ml-2 px-2 py-1 bg-orange-500 text-white text-xs rounded-full">
                  {recipeList.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`flex-1 py-5 px-6 font-semibold transition-all duration-200 rounded-t-3xl relative ${
                activeTab === 'search'
                  ? 'text-orange-600 bg-gradient-to-br from-orange-50 to-amber-50'
                  : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50/50'
              }`}
            >
              {activeTab === 'search' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>
              )}
              <Search className="w-5 h-5 inline mr-2" />
              Find Recipes
            </button>
          </div>

          {/* Scale Recipe Tab */}
          {activeTab === 'scale' && (
            <div className="p-8">
              {/* Upload Button */}
              <div className="mb-6">
                <label className="flex items-center justify-center w-full py-4 px-6 bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 rounded-2xl hover:from-orange-200 hover:to-amber-200 transition-all duration-200 cursor-pointer border-2 border-dashed border-orange-300 group">
                  <Upload className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold text-lg">Upload Recipe File</span>
                  <input
                    type="file"
                    accept=".txt,.md"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {uploadedFile && (
                  <p className="text-sm text-gray-600 mt-2 text-center flex items-center justify-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Uploaded: {uploadedFile.name}
                  </p>
                )}
              </div>

              {/* Input Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Users className="w-4 h-4 text-orange-600" />
                    How many servings do you need?
                  </label>
                  <input
                    type="number"
                    value={servings}
                    onChange={(e) => setServings(e.target.value)}
                    placeholder="e.g., 6"
                    className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-lg"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Original recipe servings
                  </label>
                  <input
                    type="number"
                    value={originalServings}
                    onChange={(e) => setOriginalServings(e.target.value)}
                    placeholder="e.g., 4"
                    className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-lg"
                  />
                </div>
              </div>

              <div className="mb-6 space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Paste your recipe here
                </label>
                <textarea
                  value={recipeText}
                  onChange={(e) => setRecipeText(e.target.value)}
                  placeholder="Paste your recipe with ingredients and instructions..."
                  rows={10}
                  className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 font-mono text-sm transition-all"
                />
              </div>

              <button
                onClick={addRecipeToList}
                disabled={loading}
                className="w-full py-4 px-6 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-semibold rounded-xl hover:from-orange-700 hover:to-amber-700 transition-all duration-200 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <CookingLoader />
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Plus className="w-5 h-5" />
                    Add Recipe to List
                  </span>
                )}
              </button>

              {/* Recipe List Section */}
              {recipeList.length > 0 && (
                <div className="mt-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                      <ChefHat className="w-6 h-6 text-orange-600" />
                      Your Recipe Collection ({recipeList.length})
                    </h2>
                    <button
                      onClick={clearAllRecipes}
                      className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" />
                      Clear All
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recipeList.map((recipe, index) => {
                      const isExpanded = expandedRecipes[recipe.id];
                      const ingredientsToShow = isExpanded ? recipe.ingredients : recipe.ingredients.slice(0, 3);
                      const hasMoreIngredients = recipe.ingredients.length > 3;

                      return (
                        <div
                          key={recipe.id}
                          className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-5 hover:shadow-lg transition-all duration-200 group"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-1 bg-green-600 text-white text-xs font-bold rounded-full">
                                  #{index + 1}
                                </span>
                                <h3 className="text-lg font-bold text-gray-800">{recipe.title}</h3>
                              </div>
                              <p className="text-sm text-gray-600">
                                Scaled for <span className="font-semibold text-green-700">{recipe.servings} servings</span>
                              </p>
                            </div>
                            <button
                              onClick={() => removeRecipe(recipe.id)}
                              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                          <div className="text-sm text-gray-700">
                            <p className="font-medium mb-2">Ingredients ({recipe.ingredients.length}):</p>
                            <ul className="space-y-1">
                              {ingredientsToShow.map((ing, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                                  <span className="text-xs">{ing}</span>
                                </li>
                              ))}
                            </ul>
                            {hasMoreIngredients && (
                              <button
                                onClick={() => setExpandedRecipes(prev => ({
                                  ...prev,
                                  [recipe.id]: !prev[recipe.id]
                                }))}
                                className="mt-2 flex items-center gap-1 text-xs text-green-700 hover:text-green-900 font-medium cursor-pointer hover:underline"
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp className="w-3 h-3" />
                                    Show less
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="w-3 h-3" />
                                    +{recipe.ingredients.length - 3} more ingredients
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Generate Combined Grocery List Button */}
                  <button
                    onClick={generateCombinedGroceryList}
                    disabled={loading}
                    className="w-full py-5 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-lg rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {loading ? (
                      <CookingLoader />
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <ShoppingCart className="w-6 h-6" />
                        <Sparkles className="w-4 h-4" />
                        Generate Smart Grocery List
                      </span>
                    )}
                  </button>
                </div>
              )}

              {/* Grocery List Display */}
              {groceryList && (
                <div className="mt-8 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl p-8 shadow-xl">
                  <h2 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-3">
                    <ShoppingCart className="w-8 h-8 text-blue-600" />
                    Your Smart Grocery List
                  </h2>
                  <p className="text-blue-700 mb-6 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    AI-combined from {recipeList.length} recipe{recipeList.length !== 1 ? 's' : ''}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(groceryList).map(([category, items]) => (
                      items.length > 0 && (
                        <div key={category} className="bg-white rounded-xl p-5 shadow-md hover:shadow-lg transition-all">
                          <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b-2 border-blue-300 flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            {category}
                          </h3>
                          <ul className="space-y-2">
                            {items.map((item, i) => (
                              <li key={i} className="flex items-start gap-3 group">
                                <div className="w-5 h-5 border-2 border-gray-300 rounded group-hover:border-blue-500 transition-colors flex-shrink-0 mt-0.5"></div>
                                <span className="text-gray-700 group-hover:text-gray-900">{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    ))}
                  </div>

                  {/* Done Button */}
                  <button
                    onClick={openPrintModal}
                    className="mt-8 w-full py-4 px-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-lg rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-6 h-6" />
                    Done - Print Options
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Search Recipes Tab */}
          {activeTab === 'search' && (
            <div className="p-8">
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  What recipe would you like to find?
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g., chocolate chip cookies, chicken parmesan..."
                    className="flex-1 px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-lg"
                    onKeyPress={(e) => e.key === 'Enter' && searchRecipes()}
                  />
                  <button
                    onClick={searchRecipes}
                    disabled={loading}
                    className="px-8 py-4 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-semibold rounded-xl hover:from-orange-700 hover:to-amber-700 transition-all disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                  >
                    {loading ? (
                      <Clock className="w-6 h-6 animate-spin" />
                    ) : (
                      <Search className="w-6 h-6" />
                    )}
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  AI will find highly-rated recipes with excellent reviews
                </p>
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">
                    Found {searchResults.length} Amazing Recipes
                  </h2>
                  {searchResults.map((recipe, index) => (
                    <div
                      key={index}
                      className="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-orange-300 hover:shadow-xl transition-all duration-200"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-2xl font-bold text-gray-800 mb-1">{recipe.title}</h3>
                          <p className="text-sm text-gray-600">Source: {recipe.source}</p>
                        </div>
                        <div className="flex items-center bg-gradient-to-r from-yellow-100 to-amber-100 px-4 py-2 rounded-full border-2 border-yellow-300">
                          <Star className="w-5 h-5 text-yellow-600 mr-1 fill-current" />
                          <span className="text-sm font-bold text-yellow-700">{recipe.rating}</span>
                        </div>
                      </div>

                      <p className="text-gray-700 mb-4 leading-relaxed">{recipe.description}</p>

                      <div className="flex gap-6 text-sm text-gray-600 mb-5 pb-4 border-b border-gray-200">
                        <span className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-orange-600" />
                          <strong>{recipe.servings}</strong> servings
                        </span>
                        <span className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-orange-600" />
                          {recipe.prepTime}
                        </span>
                      </div>

                      <button
                        onClick={() => useSearchedRecipe(recipe)}
                        className="w-full py-3 px-6 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-semibold rounded-xl hover:from-orange-700 hover:to-amber-700 transition-all shadow-md hover:shadow-lg transform hover:scale-[1.02] active:scale-[0.98]"
                      >
                        Use This Recipe
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Print Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Printer className="w-6 h-6 text-green-600" />
                <h2 className="text-2xl font-bold text-gray-800">Print Options</h2>
              </div>
              <button
                onClick={() => setShowPrintModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Option 1: Print Grocery List */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border-2 border-blue-200">
                <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                  Print Grocery List
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Print the combined grocery list with all ingredients organized by category.
                </p>
                <button
                  onClick={() => {
                    printGroceryList();
                    setShowPrintModal(false);
                  }}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  <Printer className="w-5 h-5" />
                  Print Grocery List
                </button>
              </div>

              {/* Option 2: Print Selected Recipes */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border-2 border-green-200">
                <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-green-600" />
                  Print Recipes
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Select which recipes to print with their scaled ingredients and instructions.
                </p>

                {/* Select All / Deselect All */}
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={selectAllRecipes}
                    className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded-full hover:bg-green-200 transition-colors"
                  >
                    Select All
                  </button>
                  <button
                    onClick={deselectAllRecipes}
                    className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                  >
                    Deselect All
                  </button>
                </div>

                {/* Recipe Selection List */}
                <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                  {recipeList.map((recipe) => (
                    <div
                      key={recipe.id}
                      onClick={() => toggleRecipeSelection(recipe.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                        selectedRecipesToPrint[recipe.id]
                          ? 'bg-green-100 border-2 border-green-400'
                          : 'bg-white border-2 border-gray-200 hover:border-green-300'
                      }`}
                    >
                      {selectedRecipesToPrint[recipe.id] ? (
                        <CheckSquare className="w-5 h-5 text-green-600 flex-shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{recipe.title}</p>
                        <p className="text-xs text-gray-500">{recipe.servings} servings</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => {
                    printSelectedRecipes();
                    setShowPrintModal(false);
                  }}
                  className="w-full py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all flex items-center justify-center gap-2"
                >
                  <Printer className="w-5 h-5" />
                  Print Selected Recipes ({Object.values(selectedRecipesToPrint).filter(Boolean).length})
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200">
              <button
                onClick={() => setShowPrintModal(false)}
                className="w-full py-3 px-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
