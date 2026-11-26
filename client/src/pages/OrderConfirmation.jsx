import { useEffect, useState } from "react";
import { useLocation, useParams, Link } from "react-router-dom";
import { api } from "../api/client";
import { formatPrice } from "../utils/formatPrice";

export default function OrderConfirmation(){
 const {id}=useParams();const location=useLocation();const routeOrder=location.state?.order?._id===id?location.state.order:null;
 const [order,setOrder]=useState(routeOrder);const [error,setError]=useState("");const [loading,setLoading]=useState(!routeOrder);
 useEffect(()=>{
  if(routeOrder){setOrder(routeOrder);setError("");setLoading(false);return;}
  let cancelled=false;
  setOrder(null);setError("");setLoading(true);
  api(`/orders/mine/${id}`).then(value=>{if(!cancelled)setOrder(value);}).catch(e=>{if(!cancelled)setError(e.message);}).finally(()=>{if(!cancelled)setLoading(false);});
  return ()=>{cancelled=true;};
 },[id,routeOrder]);
 if(loading)return <div className="page-state">Loading order confirmation...</div>;
 if(error)return <section className="confirmation-state"><h1>We couldn't load this order</h1><p>{error}</p><Link to="/account/orders">Go to your order history</Link></section>;
 if(!order)return <section className="confirmation-state"><h1>Order details are unavailable</h1><Link to="/account/orders">Go to your order history</Link></section>;
 return <section className="confirmation">
  <div className="success-mark">✓</div>
  <small>ORDER CONFIRMED</small>
  <h1>Your order was placed successfully!</h1>
  <p>Order ID: <strong>{order._id}</strong></p>
  <div className="delivery-message">
   <h2>What happens next?</h2>
   <p>We'll call you at <strong>{order.delivery?.phone || "your registered phone number"}</strong> when your order is out for delivery.</p>
   <p>Payment is due on delivery (Cash on Delivery).</p>
  </div>
  <div className="confirmation-summary">
   <h2>Order summary</h2>
   {order.items.map((item,index)=><div key={`${item.product}-${index}`}><span>{item.name} × {item.quantity}</span><strong>{formatPrice(item.price*item.quantity)}</strong></div>)}
   <div className="total"><span>Total</span><strong>{formatPrice(order.totalAmount)}</strong></div>
   <p>Current status: <b>{order.status}</b></p>
  </div>
  <div className="confirmation-actions">
   <Link className="confirmation-action" to="/account/orders">View order history</Link>
   <Link className="confirmation-home-action" to="/">Back to home</Link>
  </div>
 </section>;
}
