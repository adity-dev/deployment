import { Link, useLocation } from "react-router-dom";
import { getCategoryThemeClass } from "../utils/categoryTheme";

export default function Footer() {
  const location = useLocation();
  const category = new URLSearchParams(location.search).get("category");
  const categoryThemeClass = getCategoryThemeClass(category);

  return <footer className={`footer${categoryThemeClass ? ` footer--${categoryThemeClass}` : ""}`}>
    <div><h3>JEEVEE</h3><p>Your trusted destination for beauty and everyday essentials.</p></div>
    <div><h4>Shop</h4><Link to="/shop">All products</Link><Link to="/shop?category=Beauty">Beauty</Link><Link to="/shop?category=Skin%20Care">Skin Care</Link></div>
    <div><h4>Account</h4><Link to="/account">My account</Link><Link to="/account/orders">My orders</Link><Link to="/cart">My cart</Link></div>
    <div><h4>Customer care</h4><span>Cash on Delivery</span><span>Secure account access</span><span>Local product delivery</span></div>
  </footer>;
}
