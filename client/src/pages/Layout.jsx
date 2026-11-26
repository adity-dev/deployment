import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import CategoryNav from "../components/CategoryNav";
import Footer from "../components/Footer";

export default function Layout() {
  return <><Header /><CategoryNav /><main><Outlet /></main><Footer /></>;
}
