import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/products?featured=true").then(setProducts).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);
  const categories = [
    { category: "Beauty", label: "Beauty", image: "/images/beauty-category.png" },
    { category: "Skin Care", label: "Skin Care", image: "/images/skin-care-category.png" },
    { category: "Hair Care", label: "Hair Care", image: "/images/hair-care-category.png" }
  ];
  return <>
    <section className="hero">
      <div className="hero-copy"><span>JEEVEE</span><h1>Care for every<br />side of you</h1><p>Beauty and everyday essentials delivered to your door.</p><Link to="/shop">Shop now</Link></div>
      <div className="hero-art"><b>SELF<br />CARE</b><small>Everyday Wellness</small></div>
    </section>
    <section className="category-tiles">
      {categories.map(({category,label,image}) => <Link key={category} to={`/shop?category=${encodeURIComponent(category)}`}><div className={image?"category-picture":""}>{image?<img src={image} alt=""/>:label.slice(0,2)}</div><span>{label}</span></Link>)}
    </section>
    <section className="section">
      <div className="section-heading"><div><small>HANDPICKED FOR YOU</small><h2>Featured products</h2></div><Link to="/shop">View all</Link></div>
      {loading ? <div className="page-state">Loading products...</div> : error ? <div className="page-state error">{error}</div> : <div className="product-grid">{products.map(p => <ProductCard key={p._id} product={p}/>)}</div>}
    </section>
    <section className="promo-banner"><div><small>JEEVEE PICKS</small><h2>Everyday care,<br />happier living</h2><Link to="/shop">Explore products</Link></div></section>
  </>;
}
