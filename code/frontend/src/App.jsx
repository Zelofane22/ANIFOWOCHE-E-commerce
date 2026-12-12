import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { pingPageView } from "./api/analytics.js";
import Footer from "./components/Footer.jsx";
import MobileTabBar from "./components/MobileTabBar.jsx";
import PageSkeleton from "./components/PageSkeleton.jsx";
import Navbar from "./components/Navbar.jsx";
import TrustBar from "./components/TrustBar.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { SiteConfigProvider } from "./context/SiteConfigContext.jsx";
import { StoreStatusProvider } from "./context/StoreStatusContext.jsx";
import { SellerProvider } from "./context/SellerContext.jsx";
import MaintenanceBanner from "./components/MaintenanceBanner.jsx";
import { useAuth } from "./context/useAuth.js";
import { RequireAccount } from "./components/account/common.jsx";
import Home from "./pages/Home.jsx";

const hostname = window.location.hostname;
const isSellerSubdomain = hostname === "seller.anifowoche.com" || hostname === "seller.localhost" || hostname.startsWith("seller.");
const isLocalSellerMode = import.meta.env.DEV && new URLSearchParams(window.location.search).get("seller") === "1";

const Account = lazy(() => import("./pages/Account.jsx"));
const AppearanceAdmin = lazy(() => import("./pages/AppearanceAdmin.jsx"));
const AppearancePreview = lazy(() => import("./pages/AppearancePreview.jsx"));
const Addresses = lazy(() => import("./pages/Addresses.jsx"));
const Cart = lazy(() => import("./pages/Cart.jsx"));
const Catalogue = lazy(() => import("./pages/Catalogue.jsx"));
const Checkout = lazy(() => import("./pages/Checkout.jsx"));
const CookiesPolicy = lazy(() => import("./pages/legal/CookiesPolicy.jsx"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation.jsx"));
const OrderDetail = lazy(() => import("./pages/OrderDetail.jsx"));
const Orders = lazy(() => import("./pages/Orders.jsx"));
const Product = lazy(() => import("./pages/Product.jsx"));
const PrivacyPolicy = lazy(() => import("./pages/legal/PrivacyPolicy.jsx"));
const PublicShop = lazy(() => import("./pages/PublicShop.jsx"));
const SellersDirectory = lazy(() => import("./pages/SellersDirectory.jsx"));
const SellerAuth = lazy(() => import("./pages/SellerAuth.jsx"));
const SellerDashboard = lazy(() => import("./pages/SellerDashboard.jsx"));
const SellerStats = lazy(() => import("./pages/SellerStats.jsx"));
const SellerPromotions = lazy(() => import("./pages/SellerPromotions.jsx"));
const SellerOrderDetail = lazy(() => import("./pages/SellerOrderDetail.jsx"));
const SellerOrders = lazy(() => import("./pages/SellerOrders.jsx"));
const SellerProducts = lazy(() => import("./pages/SellerProducts.jsx"));
const SellerProductNew = lazy(() => import("./pages/SellerProductNew.jsx"));
const SellerProductEdit = lazy(() => import("./pages/SellerProductEdit.jsx"));
const SellerLanding = lazy(() => import("./pages/SellerLanding.jsx"));
const SellerSiteLayout = lazy(() => import("./components/seller-site/SellerSiteLayout.jsx"));
const SellerHowItWorks = lazy(() => import("./pages/SellerHowItWorks.jsx"));
const SellerFeatures = lazy(() => import("./pages/SellerFeatures.jsx"));
const SellerPricing = lazy(() => import("./pages/SellerPricing.jsx"));
const SellerBusiness = lazy(() => import("./pages/SellerBusiness.jsx"));
const SellerHelp = lazy(() => import("./pages/SellerHelp.jsx"));
const SellerProductManage = lazy(() => import("./pages/SellerProductManage.jsx"));
const SellerPlan = lazy(() => import("./pages/SellerPlan.jsx"));
const SellerSettings = lazy(() => import("./pages/SellerSettings.jsx"));
const SellerNotifications = lazy(() => import("./pages/SellerNotifications.jsx"));
const SellerShopPage = lazy(() => import("./pages/SellerShopPage.jsx"));
const TermsOfUse = lazy(() => import("./pages/legal/TermsOfUse.jsx"));
const SalesTerms = lazy(() => import("./pages/legal/SalesTerms.jsx"));
const Unsubscribe = lazy(() => import("./pages/legal/Unsubscribe.jsx"));
const Wishlist = lazy(() => import("./pages/Wishlist.jsx"));

function SellerHome() {
  const { loading, isAuthenticated } = useAuth();
  if (loading) return <PageSkeleton />;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <SellerLanding />;
}

function SellerFallback() {
  const { loading, isAuthenticated } = useAuth();
  if (loading) return <PageSkeleton />;
  return <Navigate to={isAuthenticated ? "/dashboard" : "/"} replace />;
}

function PageViewTracker() {
  const location = useLocation();

  useEffect(() => {
    pingPageView(location.pathname);
  }, [location.pathname]);

  return null;
}

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return null;
}

export default function App() {
  const location = useLocation();

  if (isSellerSubdomain || isLocalSellerMode) {
    return (
      <StoreStatusProvider>
        <AuthProvider>
          <SellerProvider>
          <CartProvider>
            <div className="min-h-screen bg-white text-ink">
              <MaintenanceBanner />
              <ScrollToTop />
              <main>
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  {/* Site vitrine vendeur : header + menu + footer communs. */}
                  <Route element={<SellerSiteLayout />}>
                    <Route path="/" element={<SellerHome />} />
                    <Route path="/comment-ca-marche" element={<SellerHowItWorks />} />
                    <Route path="/fonctionnalites" element={<SellerFeatures />} />
                    <Route path="/tarifs" element={<SellerPricing />} />
                    <Route path="/business" element={<SellerBusiness />} />
                    <Route path="/aide" element={<SellerHelp />} />
                    {/* Pages légales accessibles depuis l'inscription vendeur. */}
                    <Route path="/confidentialite" element={<PrivacyPolicy />} />
                    <Route path="/cookies" element={<CookiesPolicy />} />
                    <Route path="/conditions-generales" element={<TermsOfUse />} />
                    <Route path="/conditions-generales-de-vente" element={<SalesTerms />} />
                  </Route>
                  <Route path="/login" element={<SellerAuth />} />
                  <Route path="/register" element={<SellerAuth />} />
                  <Route path="/dashboard" element={<SellerDashboard />} />
                  <Route path="/stats" element={<SellerStats />} />
                  <Route path="/promotions" element={<SellerPromotions />} />
                  <Route path="/orders" element={<SellerOrders />} />
                  <Route path="/orders/:id" element={<SellerOrderDetail />} />
                  <Route path="/products/new" element={<SellerProductNew />} />
                  <Route path="/products/:slug" element={<SellerProductManage />} />
                  <Route path="/products/:slug/edit" element={<SellerProductEdit />} />
                  <Route path="/products" element={<SellerProducts />} />
                  <Route path="/boutique" element={<SellerShopPage />} />
                  <Route path="/plan" element={<SellerPlan />} />
                  <Route path="/settings" element={<SellerSettings />} />
                  <Route path="/notifications" element={<SellerNotifications />} />
                  <Route path="*" element={<SellerFallback />} />
                </Routes>
              </Suspense>
            </main>
          </div>
          </CartProvider>
          </SellerProvider>
        </AuthProvider>
      </StoreStatusProvider>
    );
  }

  return (
    <StoreStatusProvider>
      <SiteConfigProvider>
        <AuthProvider>
          <CartProvider>
          <div className="min-h-screen bg-white text-ink">
            <PageViewTracker />
            <ScrollToTop />
            <MaintenanceBanner />
            <TrustBar />
            <Navbar />
            <main className="pb-[calc(var(--tabbar-h)+var(--tabbar-safe)+1.5rem)] md:pb-0">
              <div key={location.pathname} className="animate-page">
                <Suspense fallback={<PageSkeleton />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/catalogue" element={<Catalogue />} />
                    <Route path="/produits/:slug" element={<Product />} />
                    <Route path="/sellers" element={<SellersDirectory />} />
                    <Route path="/sellers/:slug" element={<PublicShop />} />
                    <Route path="/confidentialite" element={<PrivacyPolicy />} />
                    <Route path="/cookies" element={<CookiesPolicy />} />
                    <Route path="/conditions-generales" element={<TermsOfUse />} />
                    <Route path="/conditions-generales-de-vente" element={<SalesTerms />} />
                    <Route path="/desinscription" element={<Unsubscribe />} />
                    <Route path="/panier" element={<Cart />} />
                    <Route path="/commande" element={<RequireAccount message="Connectez-vous pour passer commande."><Checkout /></RequireAccount>} />
                    <Route path="/commande/confirmation" element={<OrderConfirmation />} />
                    <Route path="/compte" element={<Account />} />
                    <Route path="/compte/commandes" element={<Orders />} />
                    <Route path="/compte/commandes/:id" element={<OrderDetail />} />
                    <Route path="/compte/adresses" element={<Addresses />} />
                    <Route path="/compte/favoris" element={<Wishlist />} />
                    <Route path="/admin/apparence" element={<AppearanceAdmin />} />
                    <Route path="/admin/apparence/preview/:id" element={<AppearancePreview />} />
                  </Routes>
                </Suspense>
              </div>
            </main>
            <Footer />
            <MobileTabBar />
          </div>
          </CartProvider>
        </AuthProvider>
      </SiteConfigProvider>
    </StoreStatusProvider>
  );
}
