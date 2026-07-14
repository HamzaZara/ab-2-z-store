import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HelmetProvider } from 'react-helmet-async'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import { store } from './redux/store'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthProvider } from './contexts/AuthProvider'
import ErrorBoundary from './components/common/ErrorBoundary'
import MainLayout from './layouts/MainLayout'
import AdminLayout from './admin/layouts/AdminLayout'
import AccountLayout from './customer/pages/AccountLayout'
import ProtectedRoute from './components/common/ProtectedRoute'
import { PageSkeleton } from './components/ui/Skeleton'

const Home = lazy(() => import('./pages/Home'))
const Shop = lazy(() => import('./pages/Shop'))
const SearchResults = lazy(() => import('./pages/SearchResults'))
const ProductDetails = lazy(() => import('./pages/ProductDetails'))
const Categories = lazy(() => import('./pages/Categories'))
const CategoryDetails = lazy(() => import('./pages/CategoryDetails'))
const SubcategoryDetails = lazy(() => import('./pages/SubcategoryDetails'))
const Cart = lazy(() => import('./pages/Cart'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const Compare = lazy(() => import('./pages/Compare'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'))
const Deals = lazy(() => import('./pages/Deals'))
const Contact = lazy(() => import('./pages/Contact'))
const About = lazy(() => import('./pages/About'))
const FAQ = lazy(() => import('./pages/FAQ'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))
const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy'))
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'))
const Login = lazy(() => import('./pages/auth/Login'))
const SignUp = lazy(() => import('./pages/auth/SignUp'))
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'))
const NotFound = lazy(() => import('./pages/NotFound'))
const ServerError = lazy(() => import('./pages/ServerError'))
const Offline = lazy(() => import('./pages/Offline'))
const Health = lazy(() => import('./pages/Health'))
const Blog = lazy(() => import('./pages/blog/Blog'))
const BlogDetails = lazy(() => import('./pages/blog/BlogDetails'))

const CustomerDashboard = lazy(() => import('./customer/pages/Dashboard'))
const Profile = lazy(() => import('./customer/pages/Profile'))
const Orders = lazy(() => import('./customer/pages/Orders'))
const Addresses = lazy(() => import('./customer/pages/Addresses'))
const AccountNotifications = lazy(() => import('./customer/pages/AccountNotifications'))
const Settings = lazy(() => import('./customer/pages/Settings'))
const Support = lazy(() => import('./customer/pages/Support'))
const RecentViewed = lazy(() => import('./customer/pages/RecentViewed'))
const Downloads = lazy(() => import('./customer/pages/Downloads'))
const Security = lazy(() => import('./customer/pages/Security'))
const NewsletterPrefs = lazy(() => import('./customer/pages/NewsletterPrefs'))

const AdminDashboard = lazy(() => import('./admin/pages/Dashboard'))
const AdminProducts = lazy(() => import('./admin/pages/Products'))
const AdminCategories = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminCategories })),
)
const AdminOrders = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminOrders })),
)
const AdminCustomers = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminCustomers })),
)
const AdminReviews = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminReviews })),
)
const AdminCoupons = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminCoupons })),
)
const AdminInventory = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminInventory })),
)
const AdminMedia = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminMedia })),
)
const AdminBanners = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminBanners })),
)
const AdminNotifications = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminNotifications })),
)
const AdminNewsletter = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminNewsletter })),
)
const AdminChat = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminChat })),
)
const AdminSEO = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminSEO })),
)
const AdminSettings = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminSettings })),
)
const AdminAnalytics = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminAnalytics })),
)
const AdminRoles = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminRoles })),
)
const AdminUsers = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminUsers })),
)
const AdminFooterEditor = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminFooterEditor })),
)
const AdminHomepageEditor = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminHomepageEditor })),
)
const AdminTickets = lazy(() =>
  import('./admin/pages/AdminPages').then((m) => ({ default: m.AdminTickets })),
)
const AdminPayments = lazy(() =>
  import('./admin/pages/LaunchAdmin').then((m) => ({ default: m.AdminPayments })),
)
const AdminShipping = lazy(() =>
  import('./admin/pages/LaunchAdmin').then((m) => ({ default: m.AdminShipping })),
)
const AdminTax = lazy(() =>
  import('./admin/pages/LaunchAdmin').then((m) => ({ default: m.AdminTax })),
)
const AdminBlog = lazy(() =>
  import('./admin/pages/LaunchAdmin').then((m) => ({ default: m.AdminBlog })),
)
const AdminMarketing = lazy(() =>
  import('./admin/pages/LaunchAdmin').then((m) => ({ default: m.AdminMarketing })),
)
const AdminEmails = lazy(() =>
  import('./admin/pages/LaunchAdmin').then((m) => ({ default: m.AdminEmails })),
)
const AdminSystemHealth = lazy(() =>
  import('./admin/pages/LaunchAdmin').then((m) => ({ default: m.AdminSystemHealth })),
)
const InvoiceGenerator = lazy(() => import('./admin/pages/invoice/InvoiceGenerator'))
const InvoiceHistory = lazy(() => import('./admin/pages/invoice/InvoiceHistory'))

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
})

function Lazy({ children }) {
  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
}

export default function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <HelmetProvider>
            <ThemeProvider>
              <AuthProvider>
                <BrowserRouter>
                  <Lazy>
                    <Routes>
                      <Route element={<MainLayout />}>
                        <Route index element={<Home />} />
                        <Route path="shop" element={<Shop />} />
                        <Route path="search" element={<SearchResults />} />
                        <Route path="product/:slug" element={<ProductDetails />} />
                        <Route path="categories" element={<Categories />} />
                        <Route path="category/:slug" element={<CategoryDetails />} />
                        <Route path="category/:slug/:subSlug" element={<SubcategoryDetails />} />
                        <Route path="cart" element={<Cart />} />
                        <Route path="wishlist" element={<Wishlist />} />
                        <Route path="compare" element={<Compare />} />
                        <Route path="checkout" element={<Checkout />} />
                        <Route path="order-success" element={<OrderSuccess />} />
                        <Route path="deals" element={<Deals />} />
                        <Route path="blog" element={<Blog />} />
                        <Route path="blog/:slug" element={<BlogDetails />} />
                        <Route path="contact" element={<Contact />} />
                        <Route path="about" element={<About />} />
                        <Route path="faq" element={<FAQ />} />
                        <Route path="privacy" element={<Privacy />} />
                        <Route path="terms" element={<Terms />} />
                        <Route path="shipping-policy" element={<ShippingPolicy />} />
                        <Route path="refund-policy" element={<RefundPolicy />} />
                        <Route path="login" element={<Login />} />
                        <Route path="signup" element={<SignUp />} />
                        <Route path="forgot-password" element={<ForgotPassword />} />
                        <Route path="reset-password" element={<ResetPassword />} />
                        <Route path="health" element={<Health />} />
                        <Route path="500" element={<ServerError />} />
                        <Route path="offline" element={<Offline />} />
                        <Route
                          path="account"
                          element={
                            <ProtectedRoute>
                              <AccountLayout />
                            </ProtectedRoute>
                          }
                        >
                          <Route index element={<CustomerDashboard />} />
                          <Route path="profile" element={<Profile />} />
                          <Route path="orders" element={<Orders />} />
                          <Route path="wishlist" element={<Wishlist />} />
                          <Route path="addresses" element={<Addresses />} />
                          <Route path="notifications" element={<AccountNotifications />} />
                          <Route path="recent" element={<RecentViewed />} />
                          <Route path="downloads" element={<Downloads />} />
                          <Route path="security" element={<Security />} />
                          <Route path="newsletter" element={<NewsletterPrefs />} />
                          <Route path="settings" element={<Settings />} />
                          <Route path="support" element={<Support />} />
                        </Route>
                        <Route path="*" element={<NotFound />} />
                      </Route>

                      <Route
                        path="admin"
                        element={
                          <ProtectedRoute roles={['admin', 'manager']}>
                            <AdminLayout />
                          </ProtectedRoute>
                        }
                      >
                        <Route index element={<AdminDashboard />} />
                        <Route path="analytics" element={<AdminAnalytics />} />
                        <Route path="invoices" element={<InvoiceGenerator />} />
                        <Route path="invoices/history" element={<InvoiceHistory />} />
                        <Route path="products" element={<AdminProducts />} />
                        <Route path="categories" element={<AdminCategories />} />
                        <Route path="orders" element={<AdminOrders />} />
                        <Route path="payments" element={<AdminPayments />} />
                        <Route path="shipping" element={<AdminShipping />} />
                        <Route path="tax" element={<AdminTax />} />
                        <Route path="blog" element={<AdminBlog />} />
                        <Route path="marketing" element={<AdminMarketing />} />
                        <Route path="emails" element={<AdminEmails />} />
                        <Route path="system" element={<AdminSystemHealth />} />
                        <Route path="customers" element={<AdminCustomers />} />
                        <Route path="reviews" element={<AdminReviews />} />
                        <Route path="coupons" element={<AdminCoupons />} />
                        <Route path="inventory" element={<AdminInventory />} />
                        <Route path="media" element={<AdminMedia />} />
                        <Route path="banners" element={<AdminBanners />} />
                        <Route path="notifications" element={<AdminNotifications />} />
                        <Route path="newsletter" element={<AdminNewsletter />} />
                        <Route path="chat" element={<AdminChat />} />
                        <Route path="seo" element={<AdminSEO />} />
                        <Route path="footer" element={<AdminFooterEditor />} />
                        <Route path="homepage" element={<AdminHomepageEditor />} />
                        <Route path="tickets" element={<AdminTickets />} />
                        <Route path="settings" element={<AdminSettings />} />
                        <Route path="roles" element={<AdminRoles />} />
                        <Route path="users" element={<AdminUsers />} />
                      </Route>
                    </Routes>
                  </Lazy>
                </BrowserRouter>
                <ToastContainer position="bottom-right" theme="colored" newestOnTop />
              </AuthProvider>
            </ThemeProvider>
          </HelmetProvider>
        </QueryClientProvider>
      </Provider>
    </ErrorBoundary>
  )
}
