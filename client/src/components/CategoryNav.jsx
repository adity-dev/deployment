import { Link, useLocation } from "react-router-dom";
import { getCategoryThemeClass } from "../utils/categoryTheme";

const categories = ["Beauty","Skin Care","Hair Care"];
export default function CategoryNav() {
  const location = useLocation();
  const activeCategory = new URLSearchParams(location.search).get("category");
  const themeClass = getCategoryThemeClass(activeCategory);

  return <nav className="category-nav" aria-label="Product categories">
    {categories.map(category => <Link key={category} className={category === activeCategory && themeClass ? `active active--${themeClass}` : ""} to={`/shop?category=${encodeURIComponent(category)}`}>{category}</Link>)}
  </nav>;
}
