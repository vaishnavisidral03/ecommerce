// components/PaymentModal.js
import React, { useState } from 'react';
import '../styles/PaymentModal.css';

export default function PaymentModal({ isOpen, setIsOpen, totalAmount, onPlaceOrder }) {
    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    if (!isOpen) return null;

    const validateForm = () => {
        const newErrors = {};
        
        if (!address.trim()) {
            newErrors.address = 'Delivery address is required';
        } else if (address.trim().length < 10) {
            newErrors.address = 'Please provide a complete address';
        }
        
        return newErrors;
    };

    const handlePlaceOrder = async () => {
        const newErrors = validateForm();
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        try {
            await onPlaceOrder({
                items: JSON.parse(localStorage.getItem("cartItems")) || [],
                totalAmount,
                paymentMethod,
                address: address.trim(),
            });
        } catch (error) {
            console.error('Error placing order:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setIsOpen(false);
        setAddress('');
        setErrors({});
    };

    const handleAddressChange = (e) => {
        setAddress(e.target.value);
        if (errors.address) {
            setErrors({ ...errors, address: '' });
        }
    };

    return (
        <div className="payment-modal-overlay" onClick={handleClose}>
            <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
                <div className="payment-modal-header">
                    <h2>Checkout</h2>
                    <button className="close-btn" onClick={handleClose}>×</button>
                </div>
                
                <div className="payment-content">
                    <div className="order-summary-section">
                        <h3>Order Summary</h3>
                        <div className="summary-item">
                            <span>Total Amount:</span>
                            <span className="amount">₹{totalAmount.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="delivery-section">
                        <h3>Delivery Address</h3>
                        <textarea
                            value={address}
                            onChange={handleAddressChange}
                            placeholder="Enter your complete delivery address..."
                            className={`address-input ${errors.address ? 'error' : ''}`}
                            rows="4"
                        />
                        {errors.address && <span className="error-message">{errors.address}</span>}
                    </div>

                    <div className="payment-method-section">
                        <h3>Payment Method</h3>
                        <div className="payment-options">
                            <label className="payment-option">
                                <input
                                    type="radio"
                                    name="payment"
                                    value="cod"
                                    checked={paymentMethod === 'cod'}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                />
                                <div className="payment-option-content">
                                    <div className="payment-icon">🚚</div>
                                    <div className="payment-details">
                                        <span className="payment-title">Cash on Delivery</span>
                                        <span className="payment-description">Pay when your order arrives</span>
                                    </div>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="payment-note">
                        <p>📦 Free delivery on all orders</p>
                        <p>🔒 100% secure and safe payment</p>
                        <p>📞 24/7 customer support</p>
                    </div>
                </div>

                <div className="payment-modal-footer">
                    <button className="cancel-btn" onClick={handleClose}>
                        Cancel
                    </button>
                    <button 
                        className="place-order-btn" 
                        onClick={handlePlaceOrder}
                        disabled={loading}
                    >
                        {loading ? 'Placing Order...' : `Place Order - ₹${totalAmount.toLocaleString()}`}
                    </button>
                </div>
            </div>
        </div>
    );
}