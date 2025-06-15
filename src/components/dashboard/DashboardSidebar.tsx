
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Store, 
  Menu, 
  ShoppingBag, 
  Megaphone, 
  MessageSquare, 
  Users, 
  BarChart3, 
  CreditCard, 
  Settings,
  Star,
  Plus,
  Heart,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DashboardSidebarProps {
  userType: 'restaurant' | 'reviewer';
  collapsed?: boolean;
}

const DashboardSidebar = ({ userType, collapsed = false }: DashboardSidebarProps) => {
  const location = useLocation();

  const restaurantNavItems = [
    { icon: Home, label: 'Overview', href: '/restaurant-dashboard', exact: true },
    { icon: Store, label: 'My Restaurant', href: '/restaurant-dashboard/restaurant' },
    { icon: Menu, label: 'Menu Management', href: '/restaurant-dashboard/menu' },
    { icon: ShoppingBag, label: 'Orders', href: '/restaurant-dashboard/orders' },
    { icon: Megaphone, label: 'Promotions', href: '/restaurant-dashboard/promotions' },
    { icon: MessageSquare, label: 'Reviews', href: '/restaurant-dashboard/reviews' },
    { icon: Users, label: 'Staff & Tipping', href: '/restaurant-dashboard/staff' },
    { icon: BarChart3, label: 'Analytics', href: '/restaurant-dashboard/analytics' },
    { icon: CreditCard, label: 'Payments', href: '/restaurant-dashboard/payments' },
    { icon: Settings, label: 'Settings', href: '/restaurant-dashboard/settings' },
  ];

  const reviewerNavItems = [
    { icon: Home, label: 'Home', href: '/dashboard', exact: true },
    { icon: MessageSquare, label: 'My Reviews', href: '/dashboard/reviews' },
    { icon: Plus, label: 'Add Restaurant', href: '/add-restaurant' },
    { icon: Star, label: 'Foodie Levels', href: '/dashboard/levels' },
    { icon: Heart, label: 'Favorites', href: '/dashboard/favorites' },
    { icon: User, label: 'Profile', href: '/profile-settings' },
  ];

  const navItems = userType === 'restaurant' ? restaurantNavItems : reviewerNavItems;

  const isActive = (href: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === href;
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className={cn(
      "bg-white border-r border-gray-200 h-full transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      <div className="p-4">
        <h2 className={cn(
          "font-bold text-lg text-gray-900 transition-opacity",
          collapsed ? "opacity-0" : "opacity-100"
        )}>
          {userType === 'restaurant' ? 'Restaurant' : 'Dashboard'}
        </h2>
      </div>

      <nav className="space-y-1 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active 
                  ? "bg-green-100 text-green-700" 
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Icon className={cn("h-5 w-5", collapsed ? "" : "mr-3")} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default DashboardSidebar;
