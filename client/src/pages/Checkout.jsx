import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { api } from "../api/client";
import { formatPrice } from "../utils/formatPrice";

export default function Checkout(){
 const {user}=useAuth(); const {cart,refresh}=useCart(); const navigate=useNavigate();
 const [form,setForm]=useState({fullName:user?.name||"",phone:user?.phone||"",address:"",city:"",note:""}); const [error,setError]=useState(""); const [submitting,setSubmitting]=useState(false);
 const subtotal=(cart?.items||[]).reduce((s,i)=>s+(i.product?.price||0)*i.quantity,0);
 async function submit(e){
  e.preventDefault();
  if(submitting)return;
  setError("");setSubmitting(true);
  try{
   const order=await api("/orders",{method:"POST",body:form});
   navigate(`/order-confirmation/${order._id}`,{state:{order}});
   refresh().catch(err=>console.error("Could not refresh cart after order placement",err));
  }catch(e){setError(e.message);setSubmitting(false)}
 }
 return <section className="checkout-page"><div><small>CHECKOUT</small><h1>Delivery details</h1>{error&&<div className="form-error">{error}</div>}<form onSubmit={submit} className="checkout-form"><label>Recipient name<input required value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})}/></label><label>Phone number<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Delivery address<textarea required value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></label><label>City / Municipality<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></label><label>Delivery note (optional)<textarea value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/></label><button disabled={submitting}>{submitting?"Placing order...":"Place cash on delivery order"}</button></form></div><aside className="summary"><h2>Payment</h2><p>Cash on Delivery</p><div><span>Total</span><strong>{formatPrice(subtotal)}</strong></div></aside></section>;
}
