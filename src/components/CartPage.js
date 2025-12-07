// components/CartPage.js
import React, { useContext, useEffect, useReducer, useState } from 'react';
import { ProductsContext } from '../context/ProductsContextProvider';
import { useAuth } from '../context/AuthContextProvider';
import { useNavigate } from 'react-router-dom';
import PaymentModal from './PaymentModal';
import OrderSuccessModal from './OrderSuccessModal';
import '../styles/CartPage.css';

function reducer(state, action) {
    const { productId } = action;

    switch (action.type) {
        case 'increment': 
            return { ...state, [productId]: (state[productId] || 0) + 1 };
        case 'decrement': 
            return { ...state, [productId]: Math.max((state[productId] || 0) - 1, 1) };
        case 'remove':
            const newState = { ...state };
            delete newState[productId];
            return newState;
        case 'set_quantity':
            return { ...state, [productId]: action.quantity };
        default: 
            return state;
    }
}

export default function CartPage() {
    const { addproduct, handleDeleteFromCart } = useContext(ProductsContext);
    const { getAuthHeaders, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showPayment, setShowPayment] = useState(false);
    const [showOrderSuccess, setShowOrderSuccess] = useState(false);
    const [orderId, setOrderId] = useState(null);

    // Initialize quantities for cart items
    const initialState = addproduct.reduce((acc, id) => {
        acc[id] = 1;
        return acc;
    }, {});
    
    const [state, dispatch] = useReducer(reducer, initialState);

    useEffect(() => {
        if (!isAuthenticated()) {
            navigate('/');
            return;
        }
        fetchProducts();
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        // Update quantities when cart items change
        const newState = addproduct.reduce((acc, id) => {
            acc[id] = state[id] || 1;
            return acc;
        }, {});
        
        if (Object.keys(newState).length !== Object.keys(state).length) {
            Object.keys(newState).forEach(id => {
                if (!state[id]) {
                    dispatch({ type: 'set_quantity', productId: id, quantity: 1 });
                }
            });
        }
    }, [addproduct]);

    const fetchProducts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/products');
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const cartItems = products.filter((product) => addproduct.includes(product.id));

    const totalAmount = cartItems.reduce((acc, item) => {
        const quantity = state[item.id] || 0;
        return acc + item.price * quantity;
    }, 0);

    const handleDelete = (productId) => {
        handleDeleteFromCart(productId);
        dispatch({ type: 'remove', productId });
    };

    const handlePlaceOrder = async (paymentData) => {
        try {
            const orderItems = cartItems.map(item => ({
                productId: item.id,
                quantity: state[item.id],
                price: item.price
            }));

            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    items: orderItems,
                    totalAmount,
                    shippingAddress: paymentData.address || 'Default Address'
                })
            });

            const result = await response.json();

            if (response.ok) {
                setOrderId(result.orderId);
                setShowPayment(false);
                setShowOrderSuccess(true);
                
                // Clear cart items from context
                cartItems.forEach(item => handleDeleteFromCart(item.id));
            } else {
                alert('Error placing order: ' + result.message);
            }
        } catch (error) {
            console.error('Error placing order:', error);
            alert('Error placing order. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading your cart...</p>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <div className="cart-header">
                <h1 className="cart-heading">
                    {cartItems.length > 0 ? "Your Shopping Cart" : "Your Cart is Empty"}
                </h1>
                {cartItems.length === 0 && (
                    <p className="empty-cart-message">
                        Discover amazing products and add them to your cart!
                    </p>
                )}
            </div>

            {cartItems.length > 0 && (
                <>
                    <div className="cart-grid">
                        {cartItems.map((product) => (
                            <div key={product.id} className="cart-card">
                                <button 
                                    type='button' 
                                    className="delete-btn" 
                                    onClick={() => handleDelete(product.id)}
                                    title="Remove from cart"
                                >
                                    ✕
                                </button>
                                
                                <div className="cart-item-image">
                                    <img src={product.image} alt={product.name} />
                                </div>
                                
                                <div className="cart-item-details">
                                    <h3>{product.name}</h3>
                                    <p className="item-description">{product.description}</p>
                                    <p className="item-price">₹{product.price}</p>
                                    
                                    <div className="quantity-section">
                                        <span>Quantity: {state[product.id]}</span>
                                        <div className="button-group">
                                            <button 
                                                onClick={() => dispatch({ type: 'decrement', productId: product.id })} 
                                                disabled={state[product.id] <= 1}
                                                className="quantity-btn"
                                            >
                                                -
                                            </button>
                                            <span className="quantity-display">{state[product.id]}</span>
                                            <button 
                                                onClick={() => dispatch({ type: 'increment', productId: product.id })}
                                                className="quantity-btn"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <p className="item-total">
                                        Total: ₹{(product.price * state[product.id]).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className='cart-summary-card'>
                        <div className="summary-content">
                            <h2>Order Summary</h2>
                            <div className="summary-row">
                                <span>Items ({cartItems.length})</span>
                                <span>₹{totalAmount.toLocaleString()}</span>
                            </div>
                            <div className="summary-row">
                                <span>Shipping</span>
                                <span className="free-shipping">FREE</span>
                            </div>
                            <div className="summary-divider"></div>
                            <div className="summary-row total-row">
                                <span>Total</span>
                                <span>₹{totalAmount.toLocaleString()}</span>
                            </div>
                        </div>
                        
                        <button 
                            className='continue-button' 
                            onClick={() => setShowPayment(true)}
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                </>
            )}

            <PaymentModal 
                isOpen={showPayment}
                setIsOpen={setShowPayment}
                totalAmount={totalAmount}
                onPlaceOrder={handlePlaceOrder}
            />

            <OrderSuccessModal 
                isOpen={showOrderSuccess}
                setIsOpen={setShowOrderSuccess}
                orderId={orderId}
            />
        </div>
    );
}