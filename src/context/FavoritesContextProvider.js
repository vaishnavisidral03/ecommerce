import React, { useState, createContext } from 'react';
export const FavoritesContext = createContext();
export default function FavoritesContextProvider({ children }) {
  const [favorites, setFavorites] = useState({});

  // Fetch favorites from backend on mount (only if authenticated)
  async function loadFavorites(getAuthHeaders) {
    try {
      const response = await fetch("http://localhost:5000/api/favorites", {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        // convert array of favorite products into object { productId: true }
        const favMap = {};
        data.forEach(item => {
          favMap[item.product_id] = true;
        });
        setFavorites(favMap);
      }
    } catch (err) {
      console.error("Error loading favorites:", err);
    }
  }

  function handleFavClick(productId) {
    setFavorites(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  }

  function resetFavorites() {
    setFavorites({});
  }

  return (
    <FavoritesContext.Provider value={{ favorites, handleFavClick, resetFavorites, loadFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
}

// Hook helper for consumers to access FavoritesContext
export const useFavorites = () => {
  const ReactRef = React; // preserve React import usage
  const ctx = React.useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesContextProvider');
  return ctx;
};
