import React, { useState, useEffect, useContext } from 'react';
import { FavoritesContext } from '../context/FavoritesContextProvider.js';
import { ProductsContext } from '../context/ProductsContextProvider.js';
import { useAuth } from '../context/AuthContextProvider.js';
import LoginModal from './LoginModal.js';
import '../styles/HomePage.css';
import { Link } from 'react-router-dom';

export default function HomePage() {
    const { favorites, handleFavClick, loadFavorites } = useContext(FavoritesContext);
    const { addproduct, handleAddToCart } = useContext(ProductsContext);
    const { isAuthenticated, getAuthHeaders } = useAuth();
    const [searchValue, setSearchValue] = useState("");
    const [allProducts, setAllProducts] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showLoginModal, setShowLoginModal] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        if (isAuthenticated()) {
            loadFavorites(getAuthHeaders);
        }
    }, [isAuthenticated, getAuthHeaders, loadFavorites]);

    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            if (searchValue.trim() === "") {
                setProducts(allProducts);
            } else {
                setProducts(
                    allProducts.filter((p) =>
                        p.name.toLowerCase().includes(searchValue.toLowerCase())
                    )
                );
            }
        }, 500);
    
        return () => clearTimeout(delayDebounce); // cleanup
    }, [searchValue, allProducts]);

    const fetchProducts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/products');
            if (response.ok) {
                const data = await response.json();
                setAllProducts(data);
                setProducts(data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCartClick = (productId) => {
        if (!isAuthenticated()) {
            setShowLoginModal(true);
            return;
        }
        handleAddToCart(productId);
    };

    const handleFavoriteClick = async (productId) => {
        if (!isAuthenticated()) {
            setShowLoginModal(true);
            return;
        }

        try {
            if (favorites[productId]) {
                await fetch(`http://localhost:5000/api/favorites/${productId}`, {
                    method: 'DELETE',
                    headers: getAuthHeaders()
                });
            } else {
                await fetch(`http://localhost:5000/api/favorites/${productId}`, {
                    method: 'POST',
                    headers: getAuthHeaders()
                });
            }

            handleFavClick(productId); // update local UI immediately
        } catch (error) {
            console.error("Error updating favorites:", error);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading amazing products...</p>
            </div>
        );
    }
    
    return (
        <>
            <div className="hero-section">
                <div className="hero-content">
                    <h1>Discover Amazing Products</h1>
                    <p>Shop the latest tech and gadgets with incredible deals</p>
                </div>
            </div>
            <div className='products-container'>
            <div  style={{ display: "flex", justifyContent: "flex-end" ,marginBottom:"20px"}}>
                <input type='text' placeholder='Search here...' style={{width:"20%", marginRight:"13%"}} value={searchValue} onChange={(e) => setSearchValue(e.target.value)}/>
            </div>
                <div className='products-grid'>
                    {products.map((product) => (
                        <div key={product.id} className='product-card'>
                            <div className="product-image-container">
                                <button 
                                    className="fav-button" 
                                    onClick={() => handleFavoriteClick(product.id)}
                                    title={isAuthenticated() ? "Add to favorites" : "Login to add favorites"}
                                >
                                    {favorites[product.id] ? "❤️" : "🤍"}
                                </button>
                                <Link to={`/products/${product.id}`} className="product-link">
                                    <img 
                                        src={product.image} 
                                        alt={product.name} 
                                        className="product-image" 
                                    />
                                    <div className="product-overlay">
                                        <span className="quick-view">Quick View</span>
                                    </div>
                                </Link>
                            </div>
                            
                            <div className="product-info">
                                <h3>{product.name}</h3>
                                <p className='description'>{product.description}</p>
                                <div className="product-footer">
                                    <div>

                                    <p className={`stock-info ${product.stock_quantity > 0 ? "in-stock" : "out-of-stock"}`}>
                                        {product.stock_quantity > 0 
                                        ? `In Stock: ${product.stock_quantity}` 
                                        : "Out of Stock"}
                                    </p>
                                    <span className='price'>₹{product.price}</span>
                                    </div>

                                    <button 
                                        className='add-to-cart-btn' 
                                        onClick={() => handleAddToCartClick(product.id)}
                                        disabled={product.stock_quantity === 0}
                                    >
                                        {product.stock_quantity === 0 
                                        ? "Out of Stock" 
                                        : addproduct.includes(product.id) ? "Added ✓" : "Add to Cart"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            
            <LoginModal isOpen={showLoginModal} setIsOpen={setShowLoginModal} />
        </>
    );
}
