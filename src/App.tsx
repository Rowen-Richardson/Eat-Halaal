
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Home from './pages/Index';
import Restaurants from './pages/Restaurants';
import RestaurantDetails from './pages/RestaurantDetails';
import AddRestaurant from './pages/AddRestaurant';
import ClaimRestaurant from './pages/ClaimRestaurant';
import ClaimRestaurantSearch from './pages/ClaimRestaurantSearch';
import Dashboard from './pages/Dashboard';
import MyReviews from './pages/MyReviews';
import FoodieLevels from './pages/FoodieLevels';
import Favorites from './pages/Favorites';
import ProfileSettings from './pages/ProfileSettings';
import AdminDashboard from './pages/AdminDashboard';
import Auth from './pages/Auth';
import { Toaster } from 'sonner';
import RestaurantDashboard from './pages/RestaurantDashboard';
import RestaurantManagementDashboard from './pages/RestaurantManagementDashboard';
import RestaurantOwnerDashboard from './pages/RestaurantOwnerDashboard';

const queryClient = new QueryClient();

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <Toaster />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/restaurant/:id" element={<RestaurantDetails />} />
            <Route path="/add-restaurant" element={<AddRestaurant />} />
            <Route path="/claim-restaurant/:id" element={<ClaimRestaurant />} />
            <Route path="/claim-restaurant-search" element={<ClaimRestaurantSearch />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/my-reviews" element={<MyReviews />} />
            <Route path="/foodie-levels" element={<FoodieLevels />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/profile-settings" element={<ProfileSettings />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Restaurant Owner Dashboard Routes */}
            <Route path="/restaurant-dashboard" element={<RestaurantOwnerDashboard />} />
            <Route path="/restaurant-dashboard/:id" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/home" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/restaurant" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/menu" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/promotions" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/reviews" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/analytics" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/staff" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/payments" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant-dashboard/:id/settings" element={<RestaurantManagementDashboard />} />
            
            {/* Legacy route support */}
            <Route path="/restaurant/:id/dashboard" element={<RestaurantManagementDashboard />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
