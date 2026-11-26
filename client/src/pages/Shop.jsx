import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import ProductCard from "../components/ProductCard";
import { getCategoryThemeClass } from "../utils/categoryTheme";

const categoryDescriptions = {
  Beauty: "Beauty essentials selected for your everyday routine.",
  "Skin Care": "Find the essentials for a simple, nourishing skincare routine.",
  "Hair Care": "Everyday care for strong, great-looking hair."
};
const categoryImages = {
  Beauty: "/images/beauty-category.png",
  "Skin Care": "/images/skin-care-category.png",
  "Hair Care": "/images/hair-care-category.png"
};
export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products,setProducts]=useState([]); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
  const category=params.get("category")||""; const search=params.get("search")||""; const sort=params.get("sort")||"newest";
  useEffect(()=>{
    setLoading(true);
    setError("");
    const query=new URLSearchParams({sort});
    if(category) query.set("category",category); if(search) query.set("search",search);
    api(`/products?${query}`).then(setProducts).catch(e=>setError(e.message)).finally(()=>setLoading(false));
  },[category,search,sort]);
  function set(key,value){ const next=new URLSearchParams(params); value?next.set(key,value):next.delete(key); setParams(next); }
  const productResults=loading?<div className="page-state">Loading products...</div>:error?<div className="page-state error">{error}</div>:!products.length?<div className="page-state">No products found in {category} yet.</div>:<div className="product-grid">{products.map(p=><ProductCard key={p._id} product={p}/>)}</div>;
  const categoryImage=categoryImages[category];
  const categoryThemeClass = getCategoryThemeClass(category);

  if(category) return <>
    <section className={`hero category-hero${categoryThemeClass ? ` ${categoryThemeClass}-category-hero` : ""}`}>
      <div className="hero-copy"><span>EXPLORE JEEVEE</span><h1>{category}</h1><p>{categoryDescriptions[category]||`Explore our ${category} collection, selected for your everyday needs.`}</p><a href="#category-products">Shop this collection</a></div>
      <div className={`hero-art${categoryImage?" photo-category-art":""}`}>{categoryImage?<img className="category-hero-image" src={categoryImage} alt={`${category} products`}/>:<b>{category}</b>}</div>
    </section>
    <section className={`section category-products${categoryThemeClass ? ` category-products--${categoryThemeClass}` : ""}`} id="category-products">
      <div className="section-heading"><div><small>SHOP THE COLLECTION</small><h2>{category} essentials</h2></div><label className="category-sort">Sort<select value={sort} onChange={e=>set("sort",e.target.value)}><option value="newest">Newest first</option><option value="low">Price: Low to high</option><option value="high">Price: High to low</option></select></label></div>
      {productResults}
    </section>
  </>;

  return <section className="shop-page">
    <aside className="filters"><h3>Filters</h3><label>Category<select value={category} onChange={e=>set("category",e.target.value)}><option value="">All categories</option>{["Beauty","Skin Care","Hair Care"].map(c=><option key={c}>{c}</option>)}</select></label></aside>
    <div><div className="shop-toolbar"><div><small>SHOP</small><h1>{search?`Search: ${search}`:"All products"}</h1></div><label>Sort<select value={sort} onChange={e=>set("sort",e.target.value)}><option value="newest">Newest first</option><option value="low">Price: Low to high</option><option value="high">Price: High to low</option></select></label></div>
      {productResults}
    </div>
  </section>;
}
