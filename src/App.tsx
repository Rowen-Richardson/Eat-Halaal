
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Restaurants from "./pages/Restaurants";
import RestaurantDetails from "./pages/RestaurantDetails";
import AddRestaurant from "./pages/AddRestaurant";
import ClaimRestaurantSearch from "./pages/ClaimRestaurantSearch";
import Dashboard from "./pages/Dashboard";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import RestaurantManagementDashboard from "./pages/RestaurantManagementDashboard";
import MyReviews from "./pages/MyReviews";
import FoodieLevels from "./pages/FoodieLevels";
import Favorites from "./pages/Favorites";
import ProfileSettings from "./pages/ProfileSettings";
import RestaurantClaimForm from "./components/RestaurantClaimForm";
import AdminPanel from "./components/AdminPanel";
import "./styles/google-places.css";

const queryClient = new QueryClient();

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
              <Route path="/restaurants" element={<Restaurants />} />
              <Route path="/restaurant/:id" element={<RestaurantDetails />} />
              <Route path="/add-restaurant" element={<AddRestaurant />} />
              <Route path="/claim-restaurant-search" element={<ClaimRestaurantSearch />} />
              <Route path="/claim-restaurant/:id" element={<RestaurantClaimForm />} />
              <Route path="/dashboard" element={<Dashboard />}>
                <Route index element={<MyReviews />} />
                <Route path="reviews" element={<MyReviews />} />
                <Route path="foodie-levels" element={<FoodieLevels />} />
                <Route path="favorites" element={<Favorites />} />
                <Route path="profile-settings" element={<ProfileSettings />} />
              </Route>
              <Route path="/restaurant-dashboard" element={<RestaurantDashboard />} />
              <Route path="/restaurant-management/:id" element={<RestaurantManagementDashboard />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
