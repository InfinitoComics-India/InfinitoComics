import './App.css'
import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import appStore from './redux/appStore';
import Body from './components/Body';
import Loggedin from './components/Homepage-loggedin/Body';
import Premium from './components/Homepage-premium/Body';
import Home from '../src/pages/Home/Home';
import Login from './pages/login/login'
import SignupWrapper from './pages/Signup/SignupWrapper';
import News from './pages/News_Blogs/News';
import CareerInternship from './pages/Career&Internships/CareerMain'
import InternshipsPage from './pages/Career&Internships/InternshipsPage'
import Community from './pages/community/communities'
import ForgotPassword from './pages/login/ForgotPassword';
import ResetPassword from './pages/login/ResetPassword';
import DashboardPage from './pages/Home/Dashboard';
import FeedbackForm from './pages/FeedbackForm/Feedback';
import News_Display from './pages/News_Blogs/News_Display';
import SupportUs from './pages/SupportUs/Index.jsx'
import Ultimate from './pages/Infinito Ultimate/Ultimate';
import Jobs from './pages/Career&Internships/jobs'
import AllNewsPage from './pages/News_Blogs/AllNewsDisplayPage';
import OTPVerification from './pages/resentOtp/resendOtp';
import AboutUs from './pages/aboutUs/index.jsx'
import FounderProfile from './pages/aboutUs/FounderProfile.jsx'
import ErrorPage from './pages/ErrorForm/ErrorPage.jsx';
import SignupStep3 from './pages/Signup/SignupStep3';
import Cart from './pages/Cart/Cart';
import Checkout from './pages/Checkout/Checkout';
import OrderSuccess from './pages/OrderFlow/OrderSuccess';
import OrderDetails from './pages/OrderFlow/OrderDetails';
import OrderCancel from './pages/OrderFlow/OrderCancel';
import OrderCancelled from './pages/OrderFlow/OrderCancelled';
import InfinitoAds from './pages/InfinitoAds/Ads.jsx';

import ComicsPage from './pages/Comics/ComicsPage.jsx'
import Characters from './pages/Characters/index.jsx'
import Biography from './pages/biography/Index.jsx'
import { Toaster } from 'react-hot-toast'
import Games from './pages/Games/Games.jsx'
import AnimationPage from './pages/Animation/AnimationPage.jsx'
import NotFound from './constants/errorPage/NotFound.jsx'
import NetworkError from './constants/errorPage/NetworkError'
import { RESEARCH_BASE_URL, FOUNDATION_BASE_URL } from './utils/constants.js'
import PrivacyPolicy from './pages/Policy/PrivacyPolicy.jsx';
import RefundPolicy from './pages/Policy/Refund.jsx';
import TermsOfUse from './pages/Policy/TermsofUse.jsx';
import ChildrensPrivacyPolicy from './pages/Policy/Children.jsx';
import AntiHarassmentPolicy from './pages/Policy/AntiHarassment.jsx';
import ShippingPolicy from './pages/Policy/ShippingPolicy.jsx';
import CookiePolicy from './pages/Policy/CookiePolicy.jsx';
import CancellationPolicy from './pages/Policy/CancellationPolicy.jsx';
import GrievancePolicy from './pages/Policy/GrievancePolicy.jsx';
import ComicChap from './components/Comics/ComicChap.jsx'
import ChildrensPrivacyPolicy from './pages/Policy/Children.jsx';
import AntiHarassmentPolicy from './pages/Policy/AntiHarassment.jsx';
import ProductDetail from './pages/Shop/ProductDetail.jsx';
import ShopCatalog from './pages/Shop/ShopCatalog.jsx';

function App() {
  useEffect(() => {
    const listener = (event) => {
      const allowedOrigins = [RESEARCH_BASE_URL, FOUNDATION_BASE_URL];
      if (!allowedOrigins.includes(event.origin)) return;

      if (event.data === "request-user") {
        const user = localStorage.getItem("user");
        if (user) {
          event.source.postMessage(
            { type: "user-data", payload: user },
            event.origin
          );
        }
      }
    };

    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, []);

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOnline) {
    return <NetworkError />;
  }

  const hostname = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
  const isSupportSubdomain =
    hostname.includes("supportus") ||
    hostname.includes("foundation");
  const isShopSubdomain = hostname.includes("shop");

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <Provider store={appStore}>
        <BrowserRouter basename="/">
          <Routes>
            <Route path="/" element={<Body />}>
              <Route index element={isShopSubdomain ? <ShopCatalog /> : isSupportSubdomain ? <SupportUs /> : <Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/loggedin" element={<Loggedin />} />
              <Route path="/Premium" element={<Premium />} />
              <Route path="/signup" element={<SignupWrapper />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/Reset-password" element={<ResetPassword />} />
              <Route path="/reset-password/:id/:token" element={<ResetPassword />} />
              <Route path="/verifyEmail" element={<OTPVerification />} />
              <Route path="/createAvatar" element={<SignupStep3 />} />
              <Route path="/Dashboard" element={<DashboardPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/my-account" element={<DashboardPage />} />
              <Route path="/orders" element={<Navigate to="/dashboard?tab=orders" replace />} />
              <Route path="/orders/history" element={<Navigate to="/dashboard?tab=orders" replace />} />
              <Route path="/orders/track" element={<Navigate to="/dashboard?tab=orders" replace />} />
              <Route path="/Feedback" element={<FeedbackForm />} />
              <Route path="/aboutUS" element={<AboutUs />} />
              <Route path="/founder-profile" element={<FounderProfile />} />
              <Route path="/characters" element={<Characters />} />
              <Route path="/characters/biography" element={<Biography />} />
              <Route path="/news" element={<News />} />
              <Route path="/news/:id" element={<News_Display />} />
              <Route path="/all-news" element={<AllNewsPage />} />
              <Route path="/careers" element={<CareerInternship />} />
              <Route path="/careers/apply" element={<Jobs />} />
              <Route path="/internships" element={<InternshipsPage />} />
              <Route path="/community" element={<Community />} />
              <Route path="/support-us" element={<SupportUs />} />
              <Route path="/ultimate" element={<Ultimate />} />
              <Route path="/comics" element={<ComicsPage />} />
              <Route path="/comicChap/:comicId/chapters" element={<ComicChap />} />
              <Route path="/comicChap/:comicId/chapters/pdfView" element={<ComicChap />} />
              <Route path="/games" element={<Games />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-success/:orderId" element={<OrderSuccess />} />
              <Route path="/order-success" element={<OrderSuccess />} />
              <Route path="/order-details/:orderId" element={<OrderDetails />} />
              <Route path="/order-details" element={<OrderDetails />} />
              <Route path="/order-cancel/:orderId" element={<OrderCancel />} />
              <Route path="/order-cancel" element={<OrderCancel />} />
              <Route path="/order-cancelled/:orderId" element={<OrderCancelled />} />
              <Route path="/order-cancelled" element={<OrderCancelled />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/refund-policy" element={<RefundPolicy />} />
              <Route path="/terms-of-use" element={<TermsOfUse />} />
              <Route path="/children-privacy-policy" element={<ChildrensPrivacyPolicy />} />
              <Route path="/anti-harassment" element={<AntiHarassmentPolicy />} />
              <Route path="/shipping-policy" element={<ShippingPolicy />} />
              <Route path="/cookie-policy" element={<CookiePolicy />} />
              <Route path="/cancellation-policy" element={<CancellationPolicy />} />
              <Route path="/grievance" element={<GrievancePolicy />} />
              <Route path="/ErrorReport" element={<ErrorPage />} />
              <Route path="/animation" element={<AnimationPage />} />
              <Route path="/shop" element={<ShopCatalog />} />
              <Route path="/product" element={<ProductDetail />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/shop/product/:id" element={<ProductDetail />} />
              <Route path="/merch/:id" element={<ProductDetail />} />
              <Route path="/shop/:id" element={<ProductDetail />} />
              <Route path="/tote-bags" element={<ProductDetail />} />
              <Route path="/tote-bags/:id" element={<ProductDetail />} />
              <Route path="/tshirts" element={<ProductDetail />} />
              <Route path="/tshirts/:id" element={<ProductDetail />} />
              <Route path="/hoodies" element={<ProductDetail />} />
              <Route path="/hoodies/:id" element={<ProductDetail />} />
              <Route path="/collectibles" element={<ProductDetail />} />
              <Route path="/collectibles/:id" element={<ProductDetail />} />
              <Route path="/item/:id" element={<ProductDetail />} />
              <Route path="/category/:category" element={<ProductDetail />} />
              <Route path="/category/:category/:id" element={<ProductDetail />} />
              <Route path="/ads" element={<InfinitoAds />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </Provider>
    </>
  );
}

export default App;
