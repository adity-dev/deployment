import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, MapPin, User, ShoppingBag, LogOut, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getCategoryThemeClass } from "../utils/categoryTheme";

export default function Header() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { count, cartNotice } = useCart();
  const category = new URLSearchParams(location.search).get("category");
  const categoryThemeClass = getCategoryThemeClass(category);
  function submit(e) { e.preventDefault(); navigate(`/shop?search=${encodeURIComponent(search.trim())}`); }
  return <>
    {cartNotice && <div className="cart-toast" role="status" aria-live="polite">{cartNotice.message}</div>}
    <div className={`announcement${categoryThemeClass ? ` announcement--${categoryThemeClass}` : ""}`}><span>Free delivery on selected orders</span><span>100% genuine products</span></div>
    <header className="header">
      <Link className={`brand${categoryThemeClass ? ` brand--${categoryThemeClass}` : ""}`} to="/">JEEVEE<span>SKIN, HAIR &amp; BEAUTY</span></Link>
      <form className={`search${categoryThemeClass ? ` search--${categoryThemeClass}` : ""}`} onSubmit={submit}>
        <Search size={20} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products, brands and categories" />
        <button>Search</button>
      </form>
      <div className="header-actions">
        <button className="location"><MapPin size={18} /><span><small>Deliver to</small><b>Kathmandu</b></span></button>
        {user ? <Link className="icon-link" to={user.role === "admin" ? "/admin" : "/account"}><LayoutDashboard size={20} /><span>{user.name.split(" ")[0]}</span></Link>
          : <Link className="icon-link" to="/login"><User size={20} /><span>Account</span></Link>}
        <Link className="icon-link cart-link" to="/cart"><ShoppingBag size={21} /><span>Cart</span>{count > 0 && <b>{count}</b>}</Link>
        {user && <button className="logout" onClick={() => { logout(); navigate("/"); }} aria-label="Logout"><LogOut size={19} /></button>}
      </div>
    </header>
  </>;
}
