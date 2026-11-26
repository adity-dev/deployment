import { Link } from "react-router-dom";
import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { formatPrice } from "../utils/formatPrice";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getCategoryThemeClass } from "../utils/categoryTheme";

export default function ProductCard({ product }) {
  const { addItem, cartNotice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  async function add(e) {
    e.preventDefault();
    if (!user) return navigate("/login");
    setAdding(true);
    try { await addItem(product._id, 1, product.name); } catch (err) { alert(err.message); }
    finally { setAdding(false); }
  }
  const added = cartNotice?.productId === product._id;
  const themeClass = getCategoryThemeClass(product.category);
  const productUrl = `/product/${product.slug}${product.category ? `?category=${encodeURIComponent(product.category)}` : ""}`;
  return <article className={`product-card${themeClass ? ` product-card--${themeClass}` : ""}`}>
    <Link to={productUrl}>
      <div className="product-image"><img src={product.images?.[0] || "/placeholder.svg"} alt={product.name} /></div>
      <div className="product-brand">{product.brand}</div>
      <h3>{product.name}</h3>
      <div className="product-price"><strong>{formatPrice(product.price)}</strong>{product.originalPrice > product.price && <del>{formatPrice(product.originalPrice)}</del>}</div>
    </Link>
    <button className="add-button" onClick={add} disabled={product.stock < 1 || adding}>
      {added ? <Check size={17} /> : <ShoppingBag size={17} />}
      {product.stock < 1 ? "Out of stock" : adding ? "Adding..." : added ? "Added to cart" : "Add to cart"}
    </button>
  </article>;
}
