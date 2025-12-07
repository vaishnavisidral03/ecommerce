// components/MyOrders.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContextProvider';
import { useNavigate } from 'react-router-dom';
import '../styles/MyOrders.css';

export default function MyOrders() {
    const { getAuthHeaders, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated()) {
            navigate('/');
            return;
        }
        fetchOrders();
    }, [isAuthenticated, navigate]);

    const fetchOrders = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/orders', {
                headers: getAuthHeaders()
            });
            const data = await response.json();
            setOrders(data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
         if (!status) return '#757575';
        switch (status.toLowerCase()) {
            case 'pending': return '#ff9800';
            case 'confirmed': return '#2196f3';
            case 'shipped': return '#9c27b0';
            case 'delivered': return '#4caf50';
            case 'cancelled': return '#f44336';
            default: return '#757575';
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading your orders...</p>
            </div>
        );
    }

    return (
        <div className="orders-container">
            <div className="orders-header">
                <h1>My Orders</h1>
                <p>Track and manage your orders</p>
            </div>

            {orders.length === 0 ? (
                <div className="no-orders">
                    <div className="no-orders-icon">📦</div>
                    <h2>No Orders Yet</h2>
                    <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
                    <button className="start-shopping-btn" onClick={() => navigate('/')}>
                        Start Shopping
                    </button>
                </div>
            ) : (
                <div className="orders-grid">
                    {orders.map((order) => (
                        <div key={order.id} className="order-card">
                            <div className="order-header">
                                <div className="order-id">
                                    <span>Order #{order.id}</span>
                                    <span 
                                        className="order-status"
                                        style={{ backgroundColor: getStatusColor(order.order_status ?? '') }}
                                    >
                                        {order.order_status}
                                    </span>
                                </div>
                                <div className="order-date">
                                    {formatDate(order.created_at)}
                                </div>
                            </div>

                            <div className="order-items">
                                <h4>Items Ordered:</h4>
                                {order.items.map((item, index) => (
                                    <div key={index} className="order-item">
                                        <span className="item-name">{item.name}</span>
                                        <span className="item-details">
                                            Qty: {item.quantity} × ₹{item.price}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="order-footer">
                                <div className="order-total">
                                    <span>Total: ₹{parseFloat(order.total_amount).toLocaleString()}</span>
                                </div>
                                <div className="order-payment">
                                    <span className="payment-method">
                                        💰 {order.payment_method}
                                    </span>
                                </div>
                            </div>

                            {order.shipping_address && (
                                <div className="order-address">
                                    <strong>Delivery Address:</strong>
                                    <p>{order.shipping_address}</p>
                                </div>
                            )}

                            <div className="order-actions">
                                <button className="track-btn">
                                    Track Order
                                </button>
                                {(order.order_status ?? '').toLowerCase() === 'delivered' && (
                                    <button className="review-btn">
                                        Write Review
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}