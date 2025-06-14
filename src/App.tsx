
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Restaurants from "./pages/Restaurants";
import RestaurantDetails from "./pages/RestaurantDetails";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import ReviewerDashboard from "./pages/ReviewerDashboard";
import AddRestaurant from "./pages/AddRestaurant";
import PromotionsManager from "./pages/PromotionsManager";
import EditRestaurant from "./pages/EditRestaurant";
import MenuManagement from "./pages/MenuManagement";
import ReviewManagement from "./pages/ReviewManagement";
import AdminDashboard from "./pages/AdminDashboard";
import AdminSetupPage from "./pages/AdminSetup";
import ClaimRestaurant from "./pages/ClaimRestaurant";
import ClaimRestaurantSearch from "./pages/ClaimRestaurantSearch";
import ProfileSettings from "./pages/ProfileSettings";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import RestaurantAnalytics from './pages/RestaurantAnalytics';
import MyReviews from './pages/MyReviews';
import FoodieLevels from './pages/FoodieLevels';
import Favorites from './pages/Favorites';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={0} skipDelayDuration={500}>
        <Toaster />
        <BrowserRouter>
          <AuthProvider>
            <div className="min-h-screen bg-background">
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/restaurants" element={<Restaurants />} />
                <Route path="/restaurants/:id" element={<RestaurantDetails />} />
                <Route path="/restaurant/:id" element={<RestaurantDetails />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/reviews" element={<MyReviews />} />
                <Route path="/dashboard/levels" element={<FoodieLevels />} />
                <Route path="/dashboard/favorites" element={<Favorites />} />
                <Route path="/restaurant-dashboard" element={<RestaurantDashboard />} />
                <Route path="/reviewer-dashboard" element={<ReviewerDashboard />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/admin-setup" element={<AdminSetupPage />} />
                <Route path="/add-restaurant" element={<AddRestaurant />} />
                <Route path="/promotions" element={<PromotionsManager />} />
                <Route path="/restaurant/edit/:id" element={<EditRestaurant />} />
                <Route path="/menu/edit" element={<MenuManagement />} />
                <Route path="/reviews/manage" element={<ReviewManagement />} />
                <Route path="/claim-restaurant-search" element={<ClaimRestaurantSearch />} />
                <Route path="/claim-restaurant/:id" element={<ClaimRestaurant />} />
                <Route path="/profile-settings" element={<ProfileSettings />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/restaurant-dashboard/analytics" element={<RestaurantAnalytics />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
