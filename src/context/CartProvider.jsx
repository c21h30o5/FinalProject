import { useState, useEffect, useCallback, useRef } from "react";
import { CartContext } from "./CartContext";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const [authState, setAuthState] = useState({
    isLoggedIn: false,
    userId: null,
    userName: "",
    loading: true,
  });

  const isCheckingAuthRef = useRef(false);
  const isFetchingCartRef = useRef(false); // ✅ เพิ่มมาให้เหมือน checkAuth

  // -------------------------
  // Check Auth (REFERENCE)
  // -------------------------
  const checkAuth = useCallback(async () => {
    if (isCheckingAuthRef.current) return;
    isCheckingAuthRef.current = true;

    try {
      const res = await axios.get(
        `${API_URL}/users/auth/cookie/me`,
        { withCredentials: true }
      );

      const { _id, name } = res.data.user;

      setAuthState({
        isLoggedIn: true,
        userId: _id,
        userName: name,
        loading: false,
      });
    } catch {
      setAuthState({
        isLoggedIn: false,
        userId: null,
        userName: "",
        loading: false,
      });
      setCartItems([]); // auth พัง → cart ต้อง reset
    } finally {
      isCheckingAuthRef.current = false;
    }
  }, []);

  // -------------------------
  // Fetch Cart (FOLLOW REFERENCE)
  // -------------------------
  const fetchCartFromServer = useCallback(async () => {
    if (authState.loading || !authState.isLoggedIn) return;
    if (isFetchingCartRef.current) return;
    isFetchingCartRef.current = true;

    setCartLoading(true);
    try {
      const res = await axios.get(`${API_URL}/carts`, {
        withCredentials: true,
      });

      const products = res.data?.data?.products || [];

      const formatted = products
        .filter(item => item.productId)
        .map(item => {
          const p = item.productId;
          return {
            _id: p._id,
            name: p.name,
            price: p.price,
            image: p.image || p.images?.[0] || "",
            quantity: item.quantity,
          };
        });

      setCartItems(formatted);
    } catch (err) {
      if (err.response?.status === 401) {
        console.warn("Cart 401 – keep auth state");
        setCartItems([]); // cart พัง → reset
      } else {
        console.error("Fetch cart error:", err);
      }
    } finally {
      setCartLoading(false);
      isFetchingCartRef.current = false;
    }
  }, [authState.loading, authState.isLoggedIn]);

  // -------------------------
  // Effects
  // -------------------------
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authState.loading && authState.isLoggedIn) {
      fetchCartFromServer();
    }
  }, [authState.loading, authState.isLoggedIn, fetchCartFromServer]);

  // -------------------------
// Cart Actions
// -------------------------
const addToCart = async (product) => {
  if (!authState.isLoggedIn) return;

  try {
    const productId = product._id || product.id;
    const quantity = product.quantity || 1;

    await axios.post(
      `${API_URL}/carts`,
      { productId, quantity },
      { withCredentials: true }
    );

    fetchCartFromServer();
  } catch (err) {
    if (err.response?.status === 401) {
      console.warn("addToCart unauthorized – ignore logout");
      return;
    }
    console.error(err);
  }
};

const updateQuantity = async (id, quantity) => {
  if (!authState.isLoggedIn || quantity < 1) return;

  // 1. เก็บข้อมูลเดิมไว้ก่อน (Backup) เผื่อกรณี API พัง
  const previousItems = [...cartItems];

  // 2. [Optimistic Update] อัปเดต State ทันทีเพื่อให้ UI ขยับเลขทันที
  setCartItems(current =>
    current.map(item =>
      item._id === id ? { ...item, quantity: quantity } : item
    )
  );

  try {
    await axios.put(
      `${API_URL}/carts/${id}`,
      { quantity },
      { withCredentials: true }
    );
    
    // ไม่ต้องสั่ง fetchCartFromServer() ซ้ำ เพราะเราอัปเดต State ไปแล้ว
    // ประหยัด Network ไปอีก 1 Request!
  } catch (err) {
    // 4. [Rollback] ถ้า API พัง (เช่น เน็ตหลุด) ให้ดึงข้อมูลเดิมกลับมา
    console.error("Update failed, rolling back...", err);
    setCartItems(previousItems);
    
    // แจ้งเตือนผู้ใช้เล็กน้อย
    alert("ไม่สามารถอัปเดตจำนวนสินค้าได้ กรุณาลองใหม่");
  }
};

const removeItem = async (id) => {
  if (!authState.isLoggedIn) return;

  try {
    await axios.delete(`${API_URL}/carts/${id}`, {
      withCredentials: true,
    });

    fetchCartFromServer();
  } catch (err) {
    if (err.response?.status === 401) {
      console.warn("removeItem unauthorized – ignore logout");
      return;
    }
    console.error(err);
  }
};

const clearCart = async () => {
  if (!authState.isLoggedIn) return;

  try {
    await axios.delete(`${API_URL}/carts`, {
      withCredentials: true,
    });

    fetchCartFromServer();
  } catch (err) {
    if (err.response?.status === 401) {
      console.warn("clearCart unauthorized – ignore logout");
      return;
    }
    console.error(err);
  }
};

const subtotal = cartItems.reduce(
  (sum, item) => sum + item.price * item.quantity,
  0
);
const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartLoading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        subtotal,
        cartCount,
        userId: authState.userId,
        userName: authState.userName,
        isLoggedIn: authState.isLoggedIn,
        loading: authState.loading,
        checkAuth,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;
