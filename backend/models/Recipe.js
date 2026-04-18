const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    image: {
      type: String,
      default: ""
    },
    ingredients: {
      type: [String],  // ["400g spaghetti", "6 cloves garlic", ...]
      required: true
    },
    steps: {
      type: String,
      required: true
    },
    time: {
      type: String,
      default: ""
    },
    complexity: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true
    },
    calories: {
      type: Number,
      default: 0
    },
    protein: {
      type: Number,
      default: 0
    },
    funFact: {
      type: String,
      default: ""
    },
    postedBy: {
      uid: { type: String, required: true },
      displayName: { type: String, required: true }
    },
    ratings: [
      {
        uid: { type: String },
        value: { type: Number, min: 1, max: 5 }
      }
    ],
    likes: [{ type: String }],   // array of uids who liked
    saves: [{ type: String }]    // array of uids who saved
  },
  { timestamps: true }
);

// Text index for search
recipeSchema.index({
  title: "text",
  steps: "text",
  funFact: "text"
});

module.exports = mongoose.model("Recipe", recipeSchema);