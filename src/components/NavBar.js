// components/NavBar.js
import React, { useContext, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ProductsContext } from '../context/ProductsContextProvider';
import { useAuth } from '../context/AuthContextProvider';
import LoginModal from './LoginModal';
import { FaShoppingCart, FaHeart, FaUser, FaSignOutAlt } from 'react-icons/fa';
import '../styles/NavBar.css';

export default function NavBar() {
    const { addproduct } = useContext(ProductsContext);
    const { user, logout, isAuthenticated } = useAuth();
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);

    const handleLogout = () => {
        logout();
        setShowUserMenu(false);
    };

    return (
        <>
            <nav className='navbar'>
                <div className="navbar-brand">
                    <Link to="/" className='logo'>
                        <span className="logo-icon">🛍️</span>
                        My Shop
                    </Link>
                </div>
                
                <ul className='nav-links'>
                    <li>
                        <NavLink 
                            to="/" 
                            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                        >
                            Home
                        </NavLink>
                    </li>
                    
                    {isAuthenticated() && (
                        <>
                            <li>
                                <NavLink 
                                    to="/favorites" 
                                    className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                                >
                                    <FaHeart size={18} />
                                    <span>Favorites</span>
                                </NavLink>
                            </li>
                            <li>
                                <NavLink 
                                    to="/orders" 
                                    className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                                >
                                    My Orders
                                </NavLink>
                            </li>
                        </>
                    )}
                    
                    <li>
                        <NavLink 
                            to="/cart" 
                            className={({ isActive }) => isActive ? 'nav-link active cart-link' : 'nav-link cart-link'}
                        >
                            <FaShoppingCart size={20} />
                            {addproduct.length > 0 && (
                                <span className='cart-badge'>{addproduct.length}</span>
                            )}
                        </NavLink>
                    </li>
                    
                    <li className="user-menu-container">
                        {isAuthenticated() ? (
                            <div className="user-menu">
                                <button 
                                    className="user-menu-trigger"
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                >
                                    <FaUser size={18} />
                                    <span>{user?.username}</span>
                                    <span className="dropdown-arrow">▼</span>
                                </button>
                                
                                {showUserMenu && (
                                    <div className="user-dropdown">
                                        <div className="user-info">
                                            <p>{user?.fullName}</p>
                                            <small>{user?.email}</small>
                                        </div>
                                        <hr />
                                        <button onClick={handleLogout} className="logout-btn">
                                            <FaSignOutAlt size={16} style={{marginRight:"5px"}}/>
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button 
                                className="login-btn"
                                onClick={() => setShowLoginModal(true)}
                            >
                                <FaUser size={18} />
                                Login
                            </button>
                        )}
                    </li>
                </ul>
            </nav>
            
            <LoginModal isOpen={showLoginModal} setIsOpen={setShowLoginModal} />
        </>
    );
}