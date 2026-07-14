import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Header from './Header'
import Footer from './Footer'
import ChatWidget from '../components/chat/ChatWidget'
import MobileNav from '../components/common/MobileNav'
import FloatingCartButton from '../components/cart/FloatingCartButton'
import CartSync from '../components/cart/CartSync'
import PopupManager from '../components/marketing/PopupManager'
import AnnouncementBar from '../components/marketing/AnnouncementBar'

export default function MainLayout() {
  const location = useLocation()

  return (
    <div className="flex min-h-screen flex-col pb-16 md:pb-0">
      <AnnouncementBar />
      <Header />
      <main className="flex-1" id="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28 }}
            className="page-enter"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <CartSync />
      <PopupManager />
      <ChatWidget />
      <FloatingCartButton />
      <MobileNav />
    </div>
  )
}
