// components/Favorites.js
import React, { useState, useEffect, useContext } from 'react';
import { FavoritesContext } from '../context/FavoritesContextProvider';
import { ProductsContext } from '../context/ProductsContextProvider';
import { useAuth } from '../context/AuthContextProvider';
import { useNavigate } from 'react-router-dom';
import '../styles/Favorites.css';

export default function FavoritesPage() {
    const { favorites, handleFavClick } = useContext(FavoritesContext);
    const { handleAddToCart } = useContext(ProductsContext);
    const { getAuthHeaders, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [favoriteProducts, setFavoriteProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated()) {
            navigate('/');
            return;
        }
        fetchFavorites();
    }, [isAuthenticated, navigate]);

    const fetchFavorites = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/favorites', {
                headers: getAuthHeaders()
            });
            const data = await response.json();
            setFavoriteProducts(data);
        } catch (error) {
            console.error('Error fetching favorites:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveFavorite = async (productId) => {
        try {
            await fetch(`http://localhost:5000/api/favorites/${productId}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            handleFavClick(productId); // Update local state
            setFavoriteProducts(prev => prev.filter(item => item.product_id !== productId));
        } catch (error) {
            console.error('Error removing favorite:', error);
        }
    };

    const handleAddToCartClick = (productId) => {
        handleAddToCart(productId);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading your favorites...</p>
            </div>
        );
    }

    return (
        <div className="favorites-container">
            <div className="favorites-header">
                <h1>My Favorites</h1>
                <p>Your favorite products all in one place</p>
            </div>

            {favoriteProducts.length === 0 ? (
                <div className="no-favorites">
                    <div className="no-favorites-icon">💝</div>
                    <h2>No Favorites Yet</h2>
                    <p>Start browsing products and add them to your favorites by clicking the heart icon!</p>
                    <button className="start-browsing-btn" onClick={() => navigate('/')}>
                        Start Browsing
                    </button>
                </div>
            ) : (
                <>
                    <div className="favorites-count">
                        {favoriteProducts.length} item{favoriteProducts.length > 1 ? 's' : ''} in your favorites
                    </div>
                    
                    <div className="favorites-grid">
                        {favoriteProducts.map((item) => (
                            <div key={item.product_id} className="favorite-card">
                                <div className="favorite-image-container">
                                    <button 
                                        className="remove-favorite-btn" 
                                        onClick={() => handleRemoveFavorite(item.product_id)}
                                        title="Remove from favorites"
                                    >
                                        ❤️
                                    </button>
                                    <img src={item.image} alt={item.name} className="favorite-image" />
                                </div>
                                
                                <div className="favorite-info">
                                    <h3>{item.name}</h3>
                                    <p className="favorite-description">{item.description}</p>
                                    <div className="favorite-footer">
                                        <span className="favorite-price">₹{item.price}</span>
                                        <button 
                                            className="add-to-cart-btn"
                                            onClick={() => handleAddToCartClick(item.product_id)}
                                        >
                                            Add to Cart
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}