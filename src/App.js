import logo from './logo.svg';
import './App.css';
import HomePage from './components/HomePage';
import CartPage from './components/CartPage';
import NavBar from './components/NavBar';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import FavoritesContextProvider from './context/FavoritesContextProvider';
import ProductsContextProvider from './context/ProductsContextProvider';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import MyOrders from './components/MyOrders';
import FavoritesPage from './components/FavoritesPage';
import AuthContextProvider from './context/AuthContextProvider';
import ProductDetails from './components/ProductDetails';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
          <ProductsContextProvider>
          <AuthContextProvider>
            <FavoritesContextProvider>
            <NavBar />
              <Routes>
                <Route path='/' element={<HomePage />} />
                <Route path='/orders' element={<MyOrders />} />
                <Route path='/cart' element={<CartPage />}/>
                <Route path='favorites' element={<FavoritesPage />} />
                <Route path="/products/:id" element={<ProductDetails />} />
              </Routes>
              </FavoritesContextProvider>
            </AuthContextProvider>
          </ProductsContextProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
