import React, { useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { addUser, removeUser } from './redux/userSlice';

import Body from './components/Body';
import ShopMain from './pages/ShopMain/ShopMain';
import ShopCategory from './pages/ShopCategory/ShopCategory';
import ShopProduct from './pages/ShopProduct/ShopProduct';
import Cart from './pages/Cart/Cart';
import Checkout from './pages/Checkout/Checkout';
import OrderSuccess from './pages/OrderFlow/OrderSuccess';
import OrderDetails from './pages/OrderFlow/OrderDetails';
import OrderCancel from './pages/OrderFlow/OrderCancel';
import OrderCancelled from './pages/OrderFlow/OrderCancelled';
import MyOrders from './pages/Orders/MyOrders';
import Wishlist from './pages/Wishlist/Wishlist';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const MAIN_URL =
      import.meta.env.VITE_FRONTEND_BASE_URL || 'https://infinitohq.com';

    // Load cached user immediately so we don't flash a logged-out UI.
    const cachedUser = localStorage.getItem('user');
    if (cachedUser) {
      try {
        dispatch(addUser(JSON.parse(cachedUser)));
      } catch {}
    }

    // Auth-bridge iframe pulls the user session from the main site,
    // matching the pattern used by Research and Foundation.
    const iframe = document.createElement('iframe');
    iframe.src = `${MAIN_URL}/auth-bridge.html`;
    iframe.style.cssText =
      'display:none;width:0;height:0;border:none;position:absolute;';
    document.body.appendChild(iframe);

    const handleMessage = (event) => {
      if (event.origin !== new URL(MAIN_URL).origin) return;
      if (event.data?.type === 'auth-bridge' && event.source === iframe.contentWindow) {
        if (event.data.user) {
          try {
            const userData = JSON.parse(event.data.user);
            dispatch(addUser(userData));
            localStorage.setItem('user', event.data.user);
          } catch {}
        } else {
          localStorage.removeItem('user');
          localStorage.removeItem('authtoken');
          localStorage.removeItem('token');
          dispatch(removeUser());
        }
        if (event.data.token) {
          localStorage.setItem('authtoken', event.data.token);
        }
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }

      // Legacy postMessage support (matches Research)
      if (event.data?.type === 'user-data' && event.data?.payload) {
        try {
          const userData = JSON.parse(event.data.payload);
          dispatch(addUser(userData));
          localStorage.setItem('user', event.data.payload);
        } catch {}
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      if (document.body.contains(iframe)) document.body.removeChild(iframe);
    };
  }, [dispatch]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Body />}>
            <Route index element={<ShopMain />} />
            <Route path="shop" element={<ShopMain />} />
            <Route path="products" element={<ShopCategory />} />
            <Route path="catalog" element={<ShopCategory />} />
            <Route path="category/:categoryName" element={<ShopCategory />} />
            <Route path="category" element={<ShopCategory />} />
            <Route path="shop/category/:categoryName" element={<ShopCategory />} />
            <Route path="shop/category" element={<ShopCategory />} />
            <Route path="shop/products" element={<ShopCategory />} />
            <Route path="shop/catalog" element={<ShopCategory />} />
            <Route path="product/:productId" element={<ShopProduct />} />
            <Route path="shop/product/:productId" element={<ShopProduct />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order-success/:orderId" element={<OrderSuccess />} />
            <Route path="order-success" element={<OrderSuccess />} />
            <Route path="order-details/:orderId" element={<OrderDetails />} />
            <Route path="order-details" element={<OrderDetails />} />
            <Route path="order-cancel/:orderId" element={<OrderCancel />} />
            <Route path="order-cancel" element={<OrderCancel />} />
            <Route path="order-cancelled/:orderId" element={<OrderCancelled />} />
            <Route path="order-cancelled" element={<OrderCancelled />} />
            <Route path="orders" element={<MyOrders />} />
            <Route path="my-orders" element={<MyOrders />} />
            <Route path="wishlist" element={<Wishlist />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
