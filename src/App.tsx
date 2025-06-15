import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Home from './pages/Home';
import Restaurants from './pages/Restaurants';
import AddRestaurant from './pages/AddRestaurant';
import ClaimRestaurant from './pages/ClaimRestaurant';
import ClaimRestaurantSearch from './pages/ClaimRestaurantSearch';
import Dashboard from './pages/Dashboard';
import ProfileSettings from './pages/ProfileSettings';
import AdminDashboard from './pages/AdminDashboard';
import Auth from './pages/Auth';
import { Toaster } from 'sonner';
import { QueryClient } from '@tanstack/react-query';
import RestaurantDashboard from './pages/RestaurantDashboard';
import RestaurantManagementDashboard from './pages/RestaurantManagementDashboard';

function App() {
  return (
    <AuthProvider>
      <QueryClient>
        <Toaster />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/add-restaurant" element={<AddRestaurant />} />
            <Route path="/claim-restaurant/:id" element={<ClaimRestaurant />} />
            <Route path="/claim-restaurant-search" element={<ClaimRestaurantSearch />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile-settings" element={<ProfileSettings />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/restaurant-dashboard" element={<RestaurantManagementDashboard />} />
            <Route path="/restaurant/:id/dashboard" element={<RestaurantDashboard />} />
          </Routes>
        </BrowserRouter>
      </QueryClient>
    </AuthProvider>
  );
}

export default App;
