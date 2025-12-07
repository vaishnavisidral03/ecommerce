import React, { useState, useEffect, useContext } from "react";
import { useParams } from "react-router-dom";
import { ProductsContext } from "../context/ProductsContextProvider.js";
import { useAuth } from "../context/AuthContextProvider.js";
import LoginModal from "./LoginModal.js";
import "../styles/ProductDetails.css";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const { addproduct, handleAddToCart } = useContext(ProductsContext);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const fetchProductDetails = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/products/${id}`);
      if (response.ok) {
        const data = await response.json();
        setProduct(data);
      }
    } catch (error) {
      console.error("Error fetching product details:", error);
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

  if (loading) return <p className="loading">Loading product details...</p>;
  if (!product) return <p className="error">Product not found!</p>;

  return (
    <div className="product-details-page">
      <div className="product-details-card">
        <img src={product.image} alt={product.name} className="details-image" />

        <div className="details-content">
          <h1 className="details-title">{product.name}</h1>
          <p className="details-description">{product.description}</p>
          <h3 className="details-price">₹{product.price}</h3>
          <p className={`stock-info ${product.stock_quantity > 0 ? "in-stock" : "out-of-stock"}`}>
            {product.stock_quantity > 0 
            ? `Available Stock: ${product.stock_quantity}` 
            : "Out of Stock"}
          </p>
          <button
    className="add-to-cart-btn"
    onClick={() => handleAddToCartClick(product.id)}
    disabled={product.stock_quantity === 0}
  >
    {product.stock_quantity === 0 
      ? "Out of Stock" 
      : addproduct.includes(product.id) ? "Added ✓" : "Add to Cart"}
  </button>
        </div>
      </div>

      <LoginModal isOpen={showLoginModal} setIsOpen={setShowLoginModal} />
    </div>
  );
}
