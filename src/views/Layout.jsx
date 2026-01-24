import { useLocation, Outlet } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { useEffect, useState } from "react";
import axios from "axios"
import Bottombar from "../components/Bottombar";

export function Layout() {
  const apiBase = import.meta.env.VITE_API_URL;

  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin"); 

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
  let isMounted = true; // ป้องกันการเซต state หลัง component unmount
  
  const checkAuth = async () => {
    try {
      const response = await axios.get(`${apiBase}/users/auth/cookie/me`, {
        withCredentials: true,
      });
      if (isMounted) setUser(response.data.user);
    } catch (error) {
      console.log(error)
      if (isMounted) setUser(null);
    } finally {
      if (isMounted) setAuthLoading(false);
    }
  };

  if (authLoading) { // รันเฉพาะตอนที่ยังโหลดไม่เสร็จ
    checkAuth();
  }

  return () => { isMounted = false; };
}, [apiBase, authLoading]);

  const login = async ({ email, password }) => {
  setAuthError(null);
  try {
    const response = await axios.post(
      `${apiBase}/users/auth/cookie/login`,
      { email, password },
      { withCredentials: true }
    );

    setUser(response.data.user);
    
    // แทนที่จะใช้ navigate (SPA) ให้ใช้การ reload หรือ redirect แบบดั้งเดิม
    // เพื่อให้ browser แนบ cookie ใหม่ไปกับทุุก request ที่กำลังจะเกิดขึ้น
    window.location.href = "/cart"; 
    return true;
  } catch (error) {
      const message = error.response.data.message || error.response.data.error || error.message;

      setAuthError(message || "Login failed");
      setUser(null);
      return null;
    }
  };

  const logout = async () => {
    setAuthError(null);
    try {
      await axios.post(`${apiBase}/users/auth/cookie/logout`, {}, { withCredentials: true });
    } catch (error) {
      console.log(error);
    } finally {
      setUser(null);

      window.location.href = "/";
    }
  };
  return (
    <div>
      {!isAdminPage && (
      <Navbar
        user={user}
        authLoading={authLoading}
        authError={authError}
        login={login}
        logout={logout}
      />
      )}
      <section className="pb-16 md:pb-0">
        <Outlet context={{ user, authLoading, apiBase, login, logout }} />
      </section>
      <Bottombar
      user={user}
      />
    </div>
  );
}