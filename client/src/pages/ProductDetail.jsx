import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { formatPrice } from "../utils/formatPrice";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getCategoryThemeClass } from "../utils/categoryTheme";
import QuantityInput from "../components/QuantityInput";

export default function ProductDetail(){
 const {id}=useParams(); const [product,setProduct]=useState(null); const [error,setError]=useState(""); const [qty,setQty]=useState(1);
 const {addItem,cartNotice}=useCart(); const {user}=useAuth(); const navigate=useNavigate();
 const [adding,setAdding]=useState(false);
 useEffect(()=>{api(`/products/${id}`).then(setProduct).catch(e=>setError(e.message));},[id]);
 async function add(){if(!user)return navigate("/login");setAdding(true);try{await addItem(product._id,qty,product.name)}catch(e){alert(e.message)}finally{setAdding(false)}}
 if(error)return <div className="page-state error">{error}</div>; if(!product)return <div className="page-state">Loading product...</div>;
 const themeClass = getCategoryThemeClass(product.category);
 return <section className={`detail${themeClass ? ` detail--${themeClass}` : ""}`}>
  <div className="detail-image"><img src={product.images?.[0]||"/placeholder.svg"} alt={product.name}/></div>
  <div className="detail-copy"><span className="detail-brand">{product.brand}</span><h1>{product.name}</h1><div className="detail-price"><strong>{formatPrice(product.price)}</strong>{product.originalPrice>product.price&&<del>{formatPrice(product.originalPrice)}</del>}</div><p>{product.description}</p>
   <div className="stock">{product.stock>0?`${product.stock} in stock`:"Out of stock"}</div>
   {Object.entries(product.attributes||{}).length>0&&<dl>{Object.entries(product.attributes).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>)}</dl>}
   <div className="buy-row"><QuantityInput label="Quantity" quantity={qty} max={product.stock} disabled={!product.stock} onChange={setQty}/><button disabled={!product.stock||adding} onClick={add}>{adding?"Adding...":cartNotice?.productId===product._id?"Added to cart":"Add to cart"}</button></div>
  </div>
 </section>;
}
