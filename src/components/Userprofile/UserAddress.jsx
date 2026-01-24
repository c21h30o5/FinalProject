import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;

const UserAddress = () => {
    const [address, setAddress] = useState({
        firstName: '',
        lastName: '',
        streetAddress: '',
        townCity: '',
        postcodeZip: '',
        phone: '',
        emailAddress: '',
    });
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchAddress = async () => {
            try {
                const res = await axios.get(`${API_URL}/users/address/me`, { withCredentials: true });
                if (res.data.success && res.data.data) {
                    const savedData = res.data.data;
                    setAddress({
                        firstName: savedData.firstName || '',
                        lastName: savedData.lastName || '',
                        streetAddress: savedData.streetAddress || '',
                        townCity: savedData.townCity || '',
                        postcodeZip: savedData.postcodeZip || '',
                        phone: savedData.phone || '',
                        emailAddress: savedData.emailAddress || '',
                    });
                }
            } catch (error) {
                console.error("Failed to fetch address:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAddress();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setAddress(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (address.phone && address.phone.length < 9) {
            return toast.error("กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง");
        }

        setIsSaving(true);
        try {
            const res = await axios.put(`${API_URL}/users/address/me`, address, { withCredentials: true });
            if (res.data.success) {
                toast.success("บันทึกที่อยู่เรียบร้อยแล้ว!");
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล";
            toast.error(errorMsg);
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return (
        <div className="p-8 text-center animate-pulse text-gray-500">
            กำลังโหลดข้อมูลที่อยู่...
        </div>
    );

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold mb-6 text-[#2B7A8E]">Address Information</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* แถวที่ 1: ชื่อ - นามสกุล */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">First Name *</label>
                        <input
                            type="text"
                            name="firstName"
                            value={address.firstName}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Last Name *</label>
                        <input
                            type="text"
                            name="lastName"
                            value={address.lastName}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                            required
                        />
                    </div>
                </div>

                {/* แถวที่ 2: ที่อยู่ */}
                <div>
                    <label className="block text-sm font-medium mb-1">Street address *</label>
                    <input
                        type="text"
                        name="streetAddress"
                        value={address.streetAddress}
                        onChange={handleChange}
                        placeholder="House number and street name"
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                        required
                    />
                </div>

                {/* แถวที่ 3: เมือง - รหัสไปรษณีย์ */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Town / City *</label>
                        <input
                            type="text"
                            name="townCity"
                            value={address.townCity}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Postcode / ZIP *</label>
                        <input
                            type="text"
                            name="postcodeZip"
                            value={address.postcodeZip}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                            required
                        />
                    </div>
                </div>

                {/* แถวที่ 4: เบอร์โทร - อีเมล */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Phone *</label>
                        <input
                            type="tel"
                            name="phone"
                            value={address.phone}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Email address *</label>
                        <input
                            type="email"
                            name="emailAddress"
                            value={address.emailAddress}
                            onChange={handleChange}
                            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                            required
                        />
                    </div>
                </div>

                <div className="mt-6 border-t pt-4">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className={`px-8 py-2 rounded-md font-medium shadow-md transition-all flex items-center gap-2
                            ${isSaving 
                                ? "bg-gray-400 cursor-not-allowed" 
                                : "bg-[#2B7A8E] hover:bg-[#236475] text-white"
                            }`}
                    >
                        {isSaving ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                Saving...
                            </>
                        ) : "Save Changes"}
                    </button>
                    <p className="text-xs text-gray-400 mt-2">* ข้อมูลนี้จะถูกดึงไปใช้โดยอัตโนมัติในหน้าชำระเงิน (Checkout)</p>
                </div>
            </form>
        </div>
    );
};

export default UserAddress;