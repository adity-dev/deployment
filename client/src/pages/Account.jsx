import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import { formatPrice } from "../utils/formatPrice";

export default function AccountLayout(){return <section className="account-layout"><aside><h2>My account</h2><Link to="/account">Profile</Link><Link to="/account/orders">Order history</Link></aside><Outlet/></section>}
export function Profile(){
 const {user,setUser}=useAuth();const [form,setForm]=useState({name:user?.name||"",phone:user?.phone||""});const [message,setMessage]=useState("");
 async function submit(e){e.preventDefault();try{const updated=await api("/auth/profile",{method:"PATCH",body:form});setUser(updated);setMessage("Profile updated successfully.");}catch(e){setMessage(e.message)}}
 return <div className="account-content"><h1>Profile</h1><form onSubmit={submit} className="profile-form"><label>Full name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email<input value={user?.email||""} disabled/></label><label>Phone<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><button>Save changes</button>{message&&<p>{message}</p>}</form></div>
}
export function Orders(){
 const [orders,setOrders]=useState([]);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 useEffect(()=>{
  let cancelled=false;
  api("/orders/mine").then(value=>{if(!cancelled)setOrders(value);}).catch(e=>{if(!cancelled)setError(e.message);}).finally(()=>{if(!cancelled)setLoading(false);});
  return ()=>{cancelled=true;};
 },[]);
 return <div className="account-content">
  <div className="order-history-heading"><div><h1>Order history</h1><p>All your placed orders, newest first.</p></div><Link className="order-home-button" to="/">Back to home</Link></div>
  {loading?<div className="page-state">Loading your orders...</div>:error?<div className="page-state error">{error}</div>:!orders.length?<div className="page-state">You have no previous orders.</div>:<div className="order-list">
   {orders.map(order=><article key={order._id}><Link to={`/order-confirmation/${order._id}`}><b>Order #{order._id}</b><span>{new Date(order.createdAt).toLocaleDateString()}</span><strong>{formatPrice(order.totalAmount)}</strong><em>{order.status}</em></Link></article>)}
  </div>}
 </div>
}
