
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
            <Route path="/profile-settings" element={<ProfileSettings />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/restaurant-dashboard" element={<RestaurantOwnerDashboard />} />
            <Route path="/restaurant/:id/dashboard" element={<RestaurantManagementDashboard />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
