import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { shippingFor } from "../assets/shipping";
import usePersistentState from "../hooks/usePersistentState";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {

    const currency = '₹';
    // Delivery fee for the current cart (free from ₹1,500 - see assets/shipping.js)
    const getDeliveryFee = () => shippingFor(getCartAmount());
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    // Search text and whether the search bar is open survive a refresh (this tab only).
    const [search, setSearch] = usePersistentState('kana:search', '');
    const [showSearch, setShowSearch] = usePersistentState('kana:showSearch', false);
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cartItems');
        return savedCart ? JSON.parse(savedCart) : {};
    });
    const [products, setProducts] = useState([]);
    const navigate = useNavigate();
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (token) {
            fetchUserProfile();
        }
    }, [token]);

    const fetchUserProfile = async () => {
        try {
            const response = await axios.get(`${backendUrl}/api/user/profile`, {
                headers: { token }
            });
            setUser(response.data.user);
        } catch (error) {
            console.error('Error fetching user profile:', error);
            toast.error('Error fetching user profile');
        }
    };

    const updateUser = async (userData) => {
        try {
            const response = await axios.put(`${backendUrl}/api/user/profile`, userData, {
                headers: { token }
            });
            setUser(response.data.user);
            toast.success('Profile updated successfully');
        } catch (error) {
            console.error('Error updating user profile:', error);
            toast.error(error.response?.data?.message || 'Error updating profile');
            throw error;
        }
    };

    const fetchOrders = async () => {
        try {
            const response = await axios.get(`${backendUrl}/api/orders`, {
                headers: { token }
            });
            return response.data.orders;
        } catch (error) {
            console.error('Error fetching orders:', error);
            toast.error('Error fetching orders');
            throw error;
        }
    };

    const addToCart = async (itemId, size) => {
        if (!size) {
            toast.error('Please select a size');
            return;
        }

        let cartData = structuredClone(cartItems);

        if (cartData[itemId]) {
            if (cartData[itemId][size]) {
                cartData[itemId][size] += 1;
            } else {
                cartData[itemId][size] = 1;
            }
        }
        else {
            cartData[itemId] = {};
            cartData[itemId][size] = 1;
        }

        setCartItems(cartData);

        if (token) {
            try {
                await axios.post(backendUrl + '/api/cart/add', { itemId, size }, { headers: { token } })
            } catch (error) {
                console.log(error);
                toast.error(error.message)
            }
        }
    }

    // Adds several items in one update (calling addToCart in a loop would lose all but the last,
    // because each call starts from the same cartItems snapshot). entries: [{ itemId, size, quantity }]
    const addManyToCart = async (entries) => {
        const cartData = structuredClone(cartItems);
        for (const { itemId, size, quantity = 1 } of entries) {
            if (!size) continue;
            cartData[itemId] = cartData[itemId] || {};
            cartData[itemId][size] = (cartData[itemId][size] || 0) + quantity;
        }
        setCartItems(cartData);

        if (token) {
            try {
                for (const { itemId, size, quantity = 1 } of entries) {
                    for (let i = 0; i < quantity; i++) {
                        await axios.post(backendUrl + '/api/cart/add', { itemId, size }, { headers: { token } });
                    }
                }
            } catch (error) {
                console.log(error);
                toast.error(error.message);
            }
        }
    }

    const getCartCount = () => {
        let totalCount = 0;
        for (const items in cartItems) {
            for (const item in cartItems[items]) {
                try {
                    if (cartItems[items][item] > 0) {
                        totalCount += cartItems[items][item];
                    }
                }
                catch (error) { }
            }
        }
        return totalCount;
    }

    const updateQuantity = async (itemId, size, quantity) => {
        let cartData = structuredClone(cartItems);
        cartData[itemId][size] = quantity;
        setCartItems(cartData);

        if (token) {
            try {
                // The server identifies the user from the token.
                await axios.post(backendUrl + '/api/cart/update',
                    { itemId, size, quantity },
                    { headers: { token } }
                );
            } catch (error) {
                console.log(error);
                toast.error(error.message);
            }
        }
    }


    const getCartAmount = () => {
        let totalAmount = 0;
        for (const items in cartItems) {
            let itemInfo = products.find((product) => product._id === items);
            for (const item in cartItems[items]) {
                try {
                    if (cartItems[items][item] > 0) {
                        totalAmount += itemInfo.price * cartItems[items][item]
                    }
                }
                catch (error) { }
            }
        }
        return totalAmount;
    }

    const getProductsData = async () => {
        try {
            const response = await axios.get(backendUrl + '/api/product/list');
            if (response.data.success) {
                setProducts(response.data.products)
            }
            else {
                toast.error(response.data.message)
            }
        } catch (error) {
            console.error(error);
            toast.error(error.message)
        }
    };

    // Loads the saved cart and merges it with the cart kept in this browser (higher quantity wins),
    // so a refresh or sign-in never empties the cart. Saves the merged cart back if they differed.
    const getUserCart = async () => {
        try {
            const response = await axios.get(`${backendUrl}/api/cart/get`, { headers: { token } });
            if (!response.data.success) return;

            const serverCart = response.data.cartData || {};
            let localCart = {};
            try { localCart = JSON.parse(localStorage.getItem('cartItems')) || {}; } catch { /* ignore */ }

            const merged = structuredClone(serverCart);
            for (const id in localCart) {
                for (const size in localCart[id]) {
                    const qty = Number(localCart[id][size]) || 0;
                    if (qty > 0 && qty > (merged[id]?.[size] || 0)) {
                        merged[id] = merged[id] || {};
                        merged[id][size] = qty;
                    }
                }
            }
            setCartItems(merged);

            if (JSON.stringify(merged) !== JSON.stringify(serverCart)) {
                await axios.post(`${backendUrl}/api/cart/set`, { cartData: merged }, { headers: { token } });
            }
        } catch (error) {
            console.log(error);
            // Keep the browser's cart if the server can't be reached.
        }
    }

    useEffect(() => {
        getProductsData();
    }, []);

    useEffect(() => {
        if (token) {
            getUserCart();
        }
    }, [token]);
    

    // ✅ Save cart to localStorage on change
    useEffect(() => {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    }, [cartItems]);

    const value = {
        products, 
    currency, 
    getDeliveryFee,
    token,
    setToken,
    user,
    setUser,
    search, setSearch, showSearch, setShowSearch,
    cartItems, addToCart, addManyToCart,
    getCartCount, updateQuantity,
    getCartAmount, navigate, backendUrl,
    setCartItems
    }

    const refreshCart = () => {
        if (token) {
            getUserCart();
        }
    }

    return (
        <ShopContext.Provider value={value}>
            {props.children}
        </ShopContext.Provider>
    )
}

export default ShopContextProvider;
