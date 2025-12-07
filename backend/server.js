// server.js
const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ecommerce_app',
    socketPath: '/run/mysqld/mysqld.sock'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// Routes

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password, fullName, phone } = req.body;

        // Check if user exists
        const checkUserQuery = 'SELECT * FROM users WHERE email = ? OR username = ?';
        db.query(checkUserQuery, [email, username], async (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }

            if (results.length > 0) {
                return res.status(400).json({ message: 'User already exists' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Insert new user
            const insertUserQuery = 'INSERT INTO users (username, email, password, full_name, phone) VALUES (?, ?, ?, ?, ?)';
            db.query(insertUserQuery, [username, email, hashedPassword, fullName, phone], (err, result) => {
                if (err) {
                    return res.status(500).json({ message: 'Error creating user' });
                }

                const token = jwt.sign({ id: result.insertId, username, email }, JWT_SECRET);
                res.status(201).json({
                    message: 'User created successfully',
                    token,
                    user: { id: result.insertId, username, email, fullName }
                });
            });
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/auth/login', (req, res) => {
    try {
        const { email, password } = req.body;

        const getUserQuery = 'SELECT * FROM users WHERE email = ?';
        db.query(getUserQuery, [email], async (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }

            if (results.length === 0) {
                return res.status(400).json({ message: 'Invalid credentials' });
            }

            const user = results[0];
            const isValidPassword = await bcrypt.compare(password, user.password);

            if (!isValidPassword) {
                return res.status(400).json({ message: 'Invalid credentials' });
            }

            const token = jwt.sign({ id: user.id, username: user.username, email: user.email }, JWT_SECRET);
            res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    fullName: user.full_name
                }
            });
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Products Routes
app.get('/api/products', (req, res) => {
    const getProductsQuery = 'SELECT * FROM products ORDER BY created_at DESC';
    db.query(getProductsQuery, (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(results);
    });
});

app.get('/api/products/:id', (req, res) => {
    const getProductQuery = 'SELECT * FROM products WHERE id = ?';
    db.query(getProductQuery, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(results[0]);
    });
});

// Favorites Routes
app.get('/api/favorites', authenticateToken, (req, res) => {
    const getFavoritesQuery = `
        SELECT f.*, p.name, p.price, p.image, p.description 
        FROM favorites f 
        JOIN products p ON f.product_id = p.id 
        WHERE f.user_id = ?
    `;
    db.query(getFavoritesQuery, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(results);
    });
});

app.post('/api/favorites/:productId', authenticateToken, (req, res) => {
    const addFavoriteQuery = 'INSERT INTO favorites (user_id, product_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE created_at = CURRENT_TIMESTAMP';
    db.query(addFavoriteQuery, [req.user.id, req.params.productId], (err) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json({ message: 'Added to favorites' });
    });
});

app.delete('/api/favorites/:productId', authenticateToken, (req, res) => {
    const removeFavoriteQuery = 'DELETE FROM favorites WHERE user_id = ? AND product_id = ?';
    db.query(removeFavoriteQuery, [req.user.id, req.params.productId], (err) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json({ message: 'Removed from favorites' });
    });
});

// Orders Routes
app.post('/api/orders', authenticateToken, (req, res) => {
    console.log("📦 Received order payload:", req.body);

    try {
        const { items, totalAmount, shippingAddress } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: "No items in order" });
        }

        db.beginTransaction((err) => {
            if (err) return res.status(500).json({ message: "Transaction error" });

            // 1️⃣ Insert order
            const insertOrderQuery = `
                INSERT INTO orders (user_id, total_amount, shipping_address) 
                VALUES (?, ?, ?)
            `;
            db.query(insertOrderQuery, [req.user.id, totalAmount, shippingAddress], (err, result) => {
                if (err) return db.rollback(() => res.status(500).json({ message: "Error creating order" }));

                const orderId = result.insertId;

                // 2️⃣ Insert order items
                const insertOrderItemsQuery = `
                    INSERT INTO order_items (order_id, product_id, quantity, price) 
                    VALUES ?
                `;
                const orderItemsData = items.map(item => [
                    orderId, item.productId, item.quantity, item.price
                ]);

                db.query(insertOrderItemsQuery, [orderItemsData], (err) => {
                    if (err) return db.rollback(() => res.status(500).json({ message: "Error adding order items" }));

                    // 3️⃣ Update stock for each product
                    const updateStockQuery = `
                        UPDATE products 
                        SET stock_quantity = stock_quantity - ? 
                        WHERE id = ? AND stock_quantity >= ?
                    `;

                    let stockUpdatePromises = items.map(item => new Promise((resolve, reject) => {
                        db.query(updateStockQuery, [item.quantity, item.productId, item.quantity], (err, result) => {
                            if (err) return reject(err);
                            if (result.affectedRows === 0) {
                                return reject(new Error(`Insufficient stock for product ID ${item.productId}`));
                            }
                            resolve();
                        });
                    }));

                    Promise.all(stockUpdatePromises)
                        .then(() => {
                            
                            // 4️⃣ Clear cart after successful stock update
                            const clearCartQuery = 'DELETE FROM cart_items WHERE user_id = ?';
                            db.query(clearCartQuery, [req.user.id], (err) => {
                                if (err) return db.rollback(() => res.status(500).json({ message: "Error clearing cart" }));

                                // 5️⃣ Commit transaction
                                db.commit((err) => {
                                    if (err) return db.rollback(() => res.status(500).json({ message: "Transaction commit error" }));

                                    res.status(201).json({
                                        message: "Order placed successfully",
                                        orderId
                                    });
                                });
                            });
                        })
                        .catch(error => {
                            // ❌ Rollback if stock update failed
                            db.rollback(() => res.status(400).json({ message: error.message }));
                        });
                });
            });
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});


app.get('/api/orders', authenticateToken, (req, res) => {
    const getOrdersQuery = `
        SELECT o.*, 
               GROUP_CONCAT(CONCAT(p.name, ':', oi.quantity, ':', oi.price) SEPARATOR '|') as items
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE o.user_id = ?
        GROUP BY o.id
        ORDER BY o.created_at DESC
    `;
    
    db.query(getOrdersQuery, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        
        // Parse items for each order
        const orders = results.map(order => ({
            ...order,
            items: order.items ? order.items.split('|').map(item => {
                const [name, quantity, price] = item.split(':');
                return { name, quantity: parseInt(quantity), price: parseFloat(price) };
            }) : []
        }));
        
        res.json(orders);
    });
});

// Cart Routes
app.get('/api/cart', authenticateToken, (req, res) => {
    const getCartQuery = `
        SELECT c.*, p.name, p.price, p.image, p.description 
        FROM cart_items c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.user_id = ?
    `;
    db.query(getCartQuery, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json(results);
    });
});

app.post('/api/cart/:productId', authenticateToken, (req, res) => {
    const addToCartQuery = `
        INSERT INTO cart_items (user_id, product_id, quantity) 
        VALUES (?, ?, 1) 
        ON DUPLICATE KEY UPDATE quantity = quantity + 1
    `;
    db.query(addToCartQuery, [req.user.id, req.params.productId], (err) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json({ message: 'Added to cart' });
    });
});

app.put('/api/cart/:productId', authenticateToken, (req, res) => {
    const { quantity } = req.body;
    const updateCartQuery = 'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?';
    db.query(updateCartQuery, [quantity, req.user.id, req.params.productId], (err) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json({ message: 'Cart updated' });
    });
});

app.delete('/api/cart/:productId', authenticateToken, (req, res) => {
    const removeFromCartQuery = 'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?';
    db.query(removeFromCartQuery, [req.user.id, req.params.productId], (err) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        res.json({ message: 'Removed from cart' });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// package.json dependencies needed:
/*
{
  "dependencies": {
    "express": "^4.18.2",
    "mysql2": "^3.6.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1"
  }
}
*/