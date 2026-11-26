const categoryThemeClasses = {
  Beauty: "beauty",
  "Skin Care": "skin-care",
  "Hair Care": "hair-care"
};

export function getCategoryThemeClass(category) {
  return categoryThemeClasses[category] || "";
}
