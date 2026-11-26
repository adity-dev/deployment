import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/formatPrice";
import QuantityInput from "../components/QuantityInput";

export default function Cart(){
 const {cart,updateItem,removeItem}=useCart(); const navigate=useNavigate();
 if(!cart)return <div className="page-state">Loading cart...</div>;
 const subtotal=(cart.items||[]).reduce((sum,i)=>sum+(i.product?.price||0)*i.quantity,0);
 return <section className="cart-page"><div className="section-heading"><div><small>YOUR BAG</small><h1>Shopping cart</h1></div></div>{!cart.items?.length?<div className="empty-cart"><h2>Your cart is empty</h2><Link to="/shop">Continue shopping</Link></div>:<div className="cart-layout"><div className="cart-items">{cart.items.map(i=><article className="cart-item" key={i._id}><img src={i.product?.images?.[0]||"/placeholder.svg"} alt={i.product?.name}/><div><span>{i.product?.brand}</span><h3>{i.product?.name}</h3><strong>{formatPrice(i.product?.price)}</strong></div><QuantityInput label="Qty" quantity={i.quantity} max={i.product?.stock} disabled={!i.product?.stock} onChange={quantity=>updateItem(i._id,quantity)}/><button onClick={()=>removeItem(i._id).catch(e=>alert(e.message))}>Remove</button><b>{formatPrice((i.product?.price||0)*i.quantity)}</b></article>)}</div><aside className="summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div><div><span>Delivery</span><strong>Cash on Delivery</strong></div><button onClick={()=>navigate("/checkout")}>Proceed to checkout</button></aside></div>}</section>;
}
