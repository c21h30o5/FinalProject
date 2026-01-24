import React, { useContext } from 'react' // นำ useContext มาใช้
import { Link, useLocation } from 'react-router-dom'
import { CartContext } from "../context/CartContext"; // ตรวจสอบ Path ให้ถูกต้อง

const Bottombar = ({ user }) => {
    // ดึงค่าจาก CartContext
    const { cartCount, isLoggedIn, loading } = useContext(CartContext);

    const navItems = [
        { name: "Home", img: "icon/home.png", link: "/" },
        { name: "Search", img: "icon/akar-icons_search.png", link: "/shop" },
        { name: "Cart", img: "icon/ant-design_shopping-cart-outlined.png", link: "/cart" },
        { name: "Profile", img: "icon/mdi_account-alert-outline.png", link: user ? "/userprofile" : "/login" },
    ];

    const location = useLocation();
    const currentPath = location.pathname;

    return (
        <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 h-18 z-50 md:hidden">
            <nav className="flex justify-around items-center h-full">
                {navItems.map((item) => {
                    const isCurrent = currentPath === item.link;
                    const isCart = item.name === "Cart"; // เช็คว่าเป็นปุ่มตะกร้าหรือไม่

                    return (
                        <Link
                            key={item.name}
                            to={item.link}
                            className={`
                                relative flex flex-col items-center grow 
                                text-xs font-medium 
                                p-2 mb-1 
                                min-w-0
                                ${isCurrent ? 'rounded-2xl bg-[#D6EBF3] text-gray-600'
                                    : 'text-gray-500 hover:rounded-lg'}
                            `}
                        >
                            {/* ส่วนของ Icon และ Badge */}
                            <div className="relative">
                                <img src={item.img} alt={item.name} className="h-5 w-5" />
                                
                                {/* แสดง Badge เฉพาะปุ่ม Cart และตามเงื่อนไข Login/Count */}
                                {isCart && !loading && isLoggedIn && cartCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center border border-white shadow-sm">
                                        {cartCount > 99 ? '99+' : cartCount}
                                    </span>
                                )}
                            </div>

                            {/* Label */}
                            <span className="mt-1">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    )
}

export default Bottombar