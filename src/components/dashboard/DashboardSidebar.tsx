
import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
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
  const { id } = useParams();

  const restaurantNavItems = [
    { icon: Home, label: 'Home', href: `/restaurant-dashboard/${id}/home`, fallback: `/restaurant-dashboard/${id}` },
    { icon: Store, label: 'My Restaurant', href: `/restaurant-dashboard/${id}/restaurant` },
    { icon: Menu, label: 'Menu Manager', href: `/restaurant-dashboard/${id}/menu` },
    { icon: Megaphone, label: 'Promotions', href: `/restaurant-dashboard/${id}/promotions` },
    { icon: MessageSquare, label: 'Reviews', href: `/restaurant-dashboard/${id}/reviews` },
    { icon: BarChart3, label: 'Analytics', href: `/restaurant-dashboard/${id}/analytics` },
    { icon: Users, label: 'Staff & Tipping', href: `/restaurant-dashboard/${id}/staff` },
    { icon: CreditCard, label: 'Payments & Subscriptions', href: `/restaurant-dashboard/${id}/payments` },
    { icon: Settings, label: 'Settings', href: `/restaurant-dashboard/${id}/settings` },
  ];

  const reviewerNavItems = [
    { icon: Home, label: 'Home', href: '/dashboard', exact: true },
    { icon: MessageSquare, label: 'Reviews', href: '/dashboard/reviews' },
    { icon: Star, label: 'Foodie Levels', href: '/dashboard/levels' },
    { icon: Heart, label: 'Favorites', href: '/dashboard/favorites' },
    { icon: Plus, label: 'Add Restaurant', href: '/add-restaurant' },
    { icon: User, label: 'Profile Settings', href: '/profile-settings' },
  ];

  const navItems = userType === 'restaurant' ? restaurantNavItems : reviewerNavItems;

  const isActive = (href: string, fallback?: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === href;
    }
    return location.pathname === href || (fallback && location.pathname === fallback) || location.pathname.startsWith(href);
  };

  const showOverviewNav = userType === 'restaurant' && location.pathname === '/restaurant-dashboard';

  if (showOverviewNav) {
    return (
      <div className={cn(
        "bg-white border-r border-gray-200 h-screen sticky top-0 transition-all duration-300 flex flex-col",
        collapsed ? "w-16" : "w-64"
      )}>
        <div className="p-4 border-b">
          <h2 className={cn(
            "font-bold text-lg text-gray-900 transition-opacity",
            collapsed ? "opacity-0" : "opacity-100"
          )}>
            Dashboard
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center text-center text-gray-600 p-4">
          {!collapsed && <p>Select a restaurant to manage</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-white border-r border-gray-200 h-screen sticky top-0 transition-all duration-300 flex flex-col",
      collapsed ? "w-16" : "w-64"
    )}>
      <div className="p-4 border-b">
        <h2 className={cn(
          "font-bold text-lg text-gray-900 transition-opacity",
          collapsed ? "opacity-0" : "opacity-100"
        )}>
          {userType === 'restaurant' ? 'Restaurant' : 'Dashboard'}
        </h2>
      </div>

      <nav className="flex-1 space-y-1 p-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.fallback, item.exact);
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative",
                active 
                  ? "bg-green-100 text-green-700 shadow-sm" 
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn(
                "h-5 w-5 flex-shrink-0", 
                collapsed ? "" : "mr-3",
                active ? "text-green-600" : ""
              )} />
              {!collapsed && <span className="truncate">{item.label}</span>}
              
              {/* Tooltip for collapsed state */}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default DashboardSidebar;
