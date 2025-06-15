
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import { AuthProvider } from "@/contexts/AuthContext"
import Index from "./pages/Index"
import Auth from "./pages/Auth"
import Dashboard from "./pages/Dashboard"
import Restaurants from "./pages/Restaurants"
import RestaurantDetails from "./pages/RestaurantDetails"
import UserProfile from "./pages/UserProfile"
import AddRestaurant from "./pages/AddRestaurant"
import EditRestaurant from "./pages/EditRestaurant"
import ClaimRestaurant from "./pages/ClaimRestaurant"
import ClaimRestaurantSearch from "./pages/ClaimRestaurantSearch"
import RestaurantDashboard from "./pages/RestaurantDashboard"
import MenuManagement from "./pages/MenuManagement"
import ReviewManagement from "./pages/ReviewManagement"
import RestaurantAnalytics from "./pages/RestaurantAnalytics"
import PromotionsManager from "./pages/PromotionsManager"
import AdminDashboard from "./pages/AdminDashboard"
import AdminSetup from "./pages/AdminSetup"
import ProfileSettings from "./pages/ProfileSettings"
import ReviewerDashboard from "./pages/ReviewerDashboard"
import MyReviews from "./pages/MyReviews"
import Favorites from "./pages/Favorites"
import About from "./pages/About"
import Contact from "./pages/Contact"
import FoodieLevels from "./pages/FoodieLevels"
import NotFound from "./pages/NotFound"
import RestaurantOwnerDashboard from "./pages/RestaurantOwnerDashboard"

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/restaurants" element={<Restaurants />} />
              <Route path="/restaurants/:id" element={<RestaurantDetails />} />
              <Route path="/restaurant/:id" element={<RestaurantDetails />} />
              <Route path="/user/:id" element={<UserProfile />} />
              <Route path="/add-restaurant" element={<AddRestaurant />} />
              <Route path="/edit-restaurant/:id" element={<EditRestaurant />} />
              <Route path="/claim-restaurant/:id" element={<ClaimRestaurant />} />
              <Route path="/claim-restaurant-search" element={<ClaimRestaurantSearch />} />
              <Route path="/restaurant-dashboard" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/overview" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/restaurant" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/menu" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/orders" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/promotions" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/reviews" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/staff" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/analytics" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/payments" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/settings" element={<RestaurantOwnerDashboard />} />
              <Route path="/restaurant-dashboard/:id" element={<RestaurantDashboard />} />
              <Route path="/menu-management/:id" element={<MenuManagement />} />
              <Route path="/review-management/:id" element={<ReviewManagement />} />
              <Route path="/restaurant-analytics/:id" element={<RestaurantAnalytics />} />
              <Route path="/promotions-manager/:id" element={<PromotionsManager />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/admin-setup" element={<AdminSetup />} />
              <Route path="/profile-settings" element={<ProfileSettings />} />
              <Route path="/reviewer-dashboard" element={<ReviewerDashboard />} />
              <Route path="/my-reviews" element={<MyReviews />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/foodie-levels" element={<FoodieLevels />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  )
}

export default App
