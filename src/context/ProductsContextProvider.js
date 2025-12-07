import React, { useState, createContext, useEffect } from 'react';

export const ProductsContext = createContext();

export default function ProductsContextProvider({ children }) {
    const [addproduct, setAddProduct] = useState(() => {
        // Load cart from localStorage if available
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        // Save cart to localStorage whenever it changes
        localStorage.setItem('cart', JSON.stringify(addproduct));
    }, [addproduct]);

    function handleAddToCart(productId) {
        setAddProduct((prev) => {
            if (prev.includes(productId)) return prev;
            return [...prev, productId];
        });
    }

    function handleDeleteFromCart(productId) {
        setAddProduct((prev) => prev.filter((id) => id !== productId));
    }

    function resetCart() {
        setAddProduct([]);
        localStorage.removeItem('cart');
    }

    return (
        <ProductsContext.Provider value={{ addproduct, handleAddToCart, handleDeleteFromCart, resetCart }}>
            {children}
        </ProductsContext.Provider>
    );
}

