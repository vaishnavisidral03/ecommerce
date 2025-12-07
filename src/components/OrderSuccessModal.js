// components/OrderSuccessModal.js
import React from 'react';
import { NavLink } from 'react-router-dom';
import '../styles/OrderSuccessModal.css';

export default function OrderSuccessModal({ isOpen, setIsOpen, orderId }) {
    if (!isOpen) return null;

    const handleClose = () => {
        setIsOpen(false);
    };

    return (
        <div className="success-modal-overlay" onClick={handleClose}>
            <div className="success-modal" onClick={(e) => e.stopPropagation()}>
                <div className="success-content">
                    <div className="success-icon">
                        ✅
                    </div>
                    
                    <h2>Order Placed Successfully!</h2>
                    
                    <p className="success-message">
                        Thank you for your order. Your order #{orderId} has been confirmed.
                    </p>
                    
                    <div className="order-details">
                        <div className="detail-item">
                            <span>Order ID:</span>
                            <span className="order-id">#{orderId}</span>
                        </div>
                        <div className="detail-item">
                            <span>Payment Method:</span>
                            <span>Cash on Delivery</span>
                        </div>
                        <div className="detail-item">
                            <span>Expected Delivery:</span>
                            <span>3-5 business days</span>
                        </div>
                    </div>

                    <div className="success-info">
                        <p>📦 Your order is being prepared</p>
                        <p>📧 Order confirmation sent to your email</p>
                        <p>📱 Track your order in 'My Orders'</p>
                    </div>

                    <div className="success-actions">
                        <button className="continue-shopping-btn" onClick={handleClose}>
                            Continue Shopping
                        </button>
                        <NavLink to="/orders" className="view-orders-btn" onClick={handleClose}>
                            View My Orders
                        </NavLink>
                    </div>
                </div>
            </div>
        </div>
    );
}