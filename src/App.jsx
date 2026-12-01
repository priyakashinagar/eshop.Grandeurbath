import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { ConfigProvider, App as AntApp, Spin } from 'antd'
import { StyleProvider } from '@ant-design/cssinjs'
import Header from './components/Header'
import Footer from './components/Footer'
import QuoteProvider from './components/QuoteProvider'
import WhatsAppButton from './components/WhatsAppButton'
import ShopProvider from './store/ShopProvider'
import PincodeModal from './components/shop/PincodeModal'
import MobileTabBar from './components/shop/MobileTabBar'
import ErrorBoundary from './components/ErrorBoundary'
import Home from './pages/Home'
const Products = lazy(() => import('./pages/Products'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'))
const Orders = lazy(() => import('./pages/Orders'))
const TrackOrder = lazy(() => import('./pages/TrackOrder'))
const Login = lazy(() => import('./pages/Login'))
const Account = lazy(() => import('./pages/Account'))
const ForgotPassword = lazy(() => import('./pages/PasswordReset').then((m) => ({ default: m.ForgotPassword })))
const ResetPassword = lazy(() => import('./pages/PasswordReset').then((m) => ({ default: m.ResetPassword })))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const Compare = lazy(() => import('./pages/Compare'))
const FaqPage = lazy(() => import('./pages/FaqPage'))
const Policy = lazy(() => import('./pages/Policy'))
const Hospitality = lazy(() => import('./pages/Hospitality'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
import NotFound from './pages/NotFound'

// Layout follows plantex.in, colours follow the gold Grandeur Bath logo
const theme = {
  token: {
    colorPrimary: '#AE7714',
    colorInfo: '#AE7714',
    colorSuccess: '#0D9D00',
    colorError: '#DB0000',
    colorWarning: '#E95200',
    colorLink: '#8A5C0B',
    colorTextBase: '#1C1C1C',
    colorBgSpotlight: '#161412',
    colorBorder: '#E5E5E5',
    fontFamily: '"DM Sans", sans-serif',
    borderRadius: 8,
    controlHeight: 40,
    controlHeightLG: 46,
    fontSizeLG: 15,
  },
  components: {
    Button: {
      fontWeight: 700,
      paddingInlineLG: 22,
      primaryShadow: 'none',
      defaultShadow: 'none',
    },
    Collapse: { headerBg: '#ffffff' },
    Tabs: { titleFontSizeLG: 16 },
    Segmented: { itemSelectedBg: '#161412', itemSelectedColor: '#E6C46E' },
  },
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// Shown while a page's code downloads (pages other than Home load on first visit)
const PageLoading = () => (
  <div className="grid min-h-[50vh] place-items-center">
    <Spin size="large" />
  </div>
)

export default function App() {
  const { pathname } = useLocation()
  return (
    <StyleProvider layer>
      <ConfigProvider theme={theme}>
        <AntApp>
          <ShopProvider>
            <QuoteProvider>
              <ScrollToTop />
              <Header />
              <main className="min-h-[50vh]">
                <ErrorBoundary resetKey={pathname}>
                  <Suspense fallback={<PageLoading />}>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/offers" element={<Products key="offers" preset="offers" />} />
                      <Route path="/new-arrivals" element={<Products key="new" preset="new" />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/order-success/:id" element={<OrderSuccess />} />
                      <Route path="/orders" element={<Orders />} />
                      <Route path="/track-order" element={<TrackOrder />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
                      <Route path="/account" element={<Account />} />
                      <Route path="/wishlist" element={<Wishlist />} />
                      <Route path="/compare" element={<Compare />} />
                      <Route path="/faq" element={<FaqPage />} />
                      <Route path="/policy/:slug" element={<Policy />} />
                      {/* Standard policy URLs that payment gateways (Razorpay) and customers look for */}
                      <Route path="/privacy-policy" element={<Policy slug="privacy" />} />
                      <Route path="/terms-and-conditions" element={<Policy slug="terms" />} />
                      <Route path="/terms" element={<Policy slug="terms" />} />
                      <Route path="/refund-policy" element={<Policy slug="return-refund" />} />
                      <Route path="/return-policy" element={<Policy slug="return-refund" />} />
                      <Route path="/cancellation-policy" element={<Policy slug="cancellation" />} />
                      <Route path="/cancellation-and-refund" element={<Policy slug="return-refund" />} />
                      <Route path="/shipping-policy" element={<Policy slug="shipping" />} />
                      <Route path="/contact-us" element={<Contact />} />
                      <Route path="/about-us" element={<About />} />
                      <Route path="/hospitality" element={<Hospitality />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </ErrorBoundary>
              </main>
              <Footer />
              <div className="h-16 lg:hidden" aria-hidden />
              <MobileTabBar />
              <WhatsAppButton />
              <PincodeModal />
            </QuoteProvider>
          </ShopProvider>
        </AntApp>
      </ConfigProvider>
    </StyleProvider>
  )
}
