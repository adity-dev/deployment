import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login(){
 const [form,setForm]=useState({email:"",password:""});const [error,setError]=useState("");const {login}=useAuth();const navigate=useNavigate();
 async function submit(e){e.preventDefault();setError("");try{const user=await login(form.email,form.password);navigate(user.role==="admin"?"/admin":"/");}catch(e){setError(e.message)}}
 return <AuthForm title="Welcome back" error={error}><form onSubmit={submit}><label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label><button>Sign in</button><p>New customer? <Link to="/register">Create an account</Link></p></form></AuthForm>;
}
export function Register(){
 const [form,setForm]=useState({name:"",email:"",phone:"",password:""});const [error,setError]=useState("");const {register}=useAuth();const navigate=useNavigate();
 return <AuthForm title="Create an account" error={error}><form onSubmit={async e=>{e.preventDefault();setError("");try{await register(form);navigate("/");}catch(e){setError(e.message)}}}><label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Phone (optional)<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Password<input type="password" minLength="6" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label><button>Create account</button><p>Already registered? <Link to="/login">Sign in</Link></p></form></AuthForm>;
}
function AuthForm({title,error,children}){return <section className="auth-page"><div className="auth-card"><h1>{title}</h1>{error&&<div className="form-error">{error}</div>}{children}</div></section>}
