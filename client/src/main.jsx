import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Layout from "./pages/Layout";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import { Login, Register } from "./pages/Auth";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import AccountLayout, { Profile, Orders } from "./pages/Account";
import AdminLayout, { AdminDashboard, AdminProducts, AdminOrders, AdminUsers, AdminActivities } from "./pages/Admin";
import { ProtectedRoute } from "./components/ProtectedRoute";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/components.css";

function App(){
 return <AuthProvider><CartProvider><BrowserRouter><Routes>
  <Route element={<Layout/>}>
   <Route index element={<Home/>}/><Route path="shop" element={<Shop/>}/><Route path="product/:id" element={<ProductDetail/>}/>
   <Route path="login" element={<Login/>}/><Route path="register" element={<Register/>}/>
   <Route element={<ProtectedRoute/>}><Route path="cart" element={<Cart/>}/><Route path="checkout" element={<Checkout/>}/><Route path="order-confirmation/:id" element={<OrderConfirmation/>}/>
    <Route path="account" element={<AccountLayout/>}><Route index element={<Profile/>}/><Route path="orders" element={<Orders/>}/></Route>
   </Route>
   <Route element={<ProtectedRoute admin/>}><Route path="admin" element={<AdminLayout/>}><Route index element={<AdminDashboard/>}/><Route path="products" element={<AdminProducts/>}/><Route path="orders" element={<AdminOrders/>}/><Route path="users" element={<AdminUsers/>}/><Route path="activities" element={<AdminActivities/>}/></Route></Route>
   <Route path="*" element={<div className="page-state">Page not found</div>}/>
  </Route>
 </Routes></BrowserRouter></CartProvider></AuthProvider>
}
ReactDOM.createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
