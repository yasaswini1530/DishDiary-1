const express = require("express");
const router = express.Router();
const Recipe = require("../models/Recipe");
const verifyToken = require("../middleware/authMiddleware");

// GET /api/recipes
// Get all recipes (newest first)
router.get("/", async (req, res) => {
  try {
    const recipes = await Recipe.find().sort({ createdAt: -1 });
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/recipes/search?q=pasta
// GET /api/recipes/search?ingredients=tomato,onion,egg
// Keyword + ingredient-based search
router.get("/search", async (req, res) => {
  const { q, ingredients } = req.query;

  try {
    let recipes = [];

    if (ingredients) {
      // Ingredient-based search — score by overlap
      const allRecipes = await Recipe.find();
      const queryIngredients = ingredients
        .split(",")
        .map(i => i.trim().toLowerCase());

      recipes = allRecipes
        .map(recipe => {
          const recipeIngredients = recipe.ingredients.map(i => i.toLowerCase());
          const matchCount = queryIngredients.filter(qi =>
            recipeIngredients.some(ri => ri.includes(qi))
          ).length;
          return { recipe, matchCount };
        })
        .filter(r => r.matchCount > 0)
        .sort((a, b) => b.matchCount - a.matchCount)
        .map(r => r.recipe);

    } else if (q) {
      // Keyword search using MongoDB text index
      recipes = await Recipe.find(
        { $text: { $search: q } },
        { score: { $meta: "textScore" } }
      ).sort({ score: { $meta: "textScore" } });

      // Also search by title with regex as fallback
      if (recipes.length === 0) {
        recipes = await Recipe.find({
          title: { $regex: q, $options: "i" }
        });
      }
    } else {
      recipes = await Recipe.find().sort({ createdAt: -1 });
    }

    res.json(recipes);
  } catch (err) {
    console.error("Search error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/recipes/:id
// Get single recipe
router.get("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/recipes
// Create a new recipe (protected)
router.post("/", verifyToken, async (req, res) => {
  const {
    title, image, ingredients, steps,
    time, complexity, calories, protein, funFact
  } = req.body;

  if (!title || !ingredients || !steps || !complexity) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const recipe = new Recipe({
      title,
      image: image || "",
      ingredients: Array.isArray(ingredients)
        ? ingredients
        : ingredients.split("\n").map(i => i.trim()).filter(Boolean),
      steps,
      time,
      complexity,
      calories: calories || 0,
      protein: protein || 0,
      funFact: funFact || "",
      postedBy: {
        uid: req.user.uid,
        displayName: req.user.name || req.user.email
      }
    });

    await recipe.save();
    res.status(201).json(recipe);
  } catch (err) {
    console.error("Post recipe error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/recipes/:id/rate
// Rate a recipe (protected)
router.post("/:id/rate", verifyToken, async (req, res) => {
  const { value } = req.body;

  if (!value || value < 1 || value > 5)
    return res.status(400).json({ message: "Rating must be between 1 and 5" });

  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    // Update existing rating or add new one
    const existingIndex = recipe.ratings.findIndex(r => r.uid === req.user.uid);
    if (existingIndex > -1) {
      recipe.ratings[existingIndex].value = value;
    } else {
      recipe.ratings.push({ uid: req.user.uid, value });
    }

    await recipe.save();

    const avg = recipe.ratings.reduce((sum, r) => sum + r.value, 0) / recipe.ratings.length;
    res.json({ avg: avg.toFixed(1), count: recipe.ratings.length });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/recipes/:id/like
// Like or unlike a recipe (protected)
router.post("/:id/like", verifyToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    const uid = req.user.uid;
    const liked = recipe.likes.includes(uid);

    if (liked) {
      recipe.likes = recipe.likes.filter(u => u !== uid);
    } else {
      recipe.likes.push(uid);
    }

    await recipe.save();
    res.json({ liked: !liked, count: recipe.likes.length });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/recipes/:id/save
// Save or unsave a recipe (protected)
router.post("/:id/save", verifyToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    const uid = req.user.uid;
    const saved = recipe.saves.includes(uid);

    if (saved) {
      recipe.saves = recipe.saves.filter(u => u !== uid);
    } else {
      recipe.saves.push(uid);
    }

    await recipe.save();
    res.json({ saved: !saved, count: recipe.saves.length });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/recipes/:id
// Delete a recipe (only by owner)
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    if (recipe.postedBy.uid !== req.user.uid)
      return res.status(403).json({ message: "Not authorized" });

    await recipe.deleteOne();
    res.json({ message: "Recipe deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/recipes/:id
// Edit a recipe (only owner)
router.put("/:id", verifyToken, async (req, res) => {
    console.log("PUT hit for ID:", req.params.id); // add this
    console.log("User UID:", req.user?.uid); 
  try {
    const recipe = await Recipe.findById(req.params.id);
    console.log("Recipe found:", recipe?._id); 
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    if (recipe.postedBy.uid !== req.user.uid)
      return res.status(403).json({ message: "Not authorized" });

    const {
      title, image, ingredients, steps,
      time, complexity, calories, protein, funFact
    } = req.body;

    recipe.title = title || recipe.title;
    recipe.image = image ?? recipe.image;
    recipe.ingredients = ingredients || recipe.ingredients;
    recipe.steps = steps || recipe.steps;
    recipe.time = time || recipe.time;
    recipe.complexity = complexity || recipe.complexity;
    recipe.calories = calories ?? recipe.calories;
    recipe.protein = protein ?? recipe.protein;
    recipe.funFact = funFact ?? recipe.funFact;

    await recipe.save();
    res.json(recipe);
  } catch (err) {
    console.error("Edit recipe error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;