
import React, { useState } from 'react';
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
  User,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DashboardSidebarProps {
  userType: 'restaurant' | 'reviewer';
  collapsed?: boolean;
}

const DashboardSidebar = ({ userType, collapsed: controlledCollapsed }: DashboardSidebarProps) => {
  const location = useLocation();
  const { id } = useParams();
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  
  // Use controlled collapsed state if provided, otherwise use internal state
  const collapsed = controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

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
    { icon: MessageSquare, label: 'My Reviews', href: '/dashboard/reviews' },
    { icon: Plus, label: 'Add Restaurant', href: '/add-restaurant' },
    { icon: Star, label: 'Foodie Levels', href: '/dashboard/levels' },
    { icon: Heart, label: 'Favorites', href: '/dashboard/favorites' },
    { icon: User, label: 'Profile', href: '/profile-settings' },
  ];

  const navItems = userType === 'restaurant' ? restaurantNavItems : reviewerNavItems;

  const isActive = (href: string, fallback?: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === href;
    }
    return location.pathname === href || (fallback && location.pathname === fallback) || location.pathname.startsWith(href);
  };

  const showOverviewNav = userType === 'restaurant' && location.pathname === '/restaurant-dashboard';

  const toggleCollapse = () => {
    if (controlledCollapsed === undefined) {
      setInternalCollapsed(!internalCollapsed);
    }
  };

  if (showOverviewNav) {
    return (
      <div className={cn(
        "bg-white border-r border-gray-200 h-full transition-all duration-300 relative",
        collapsed ? "w-16" : "w-64"
      )}>
        {controlledCollapsed === undefined && (
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleCollapse}
            className="absolute -right-3 top-4 h-6 w-6 rounded-full border bg-white z-10"
          >
            {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </Button>
        )}
        <div className="p-4">
          <h2 className={cn(
            "font-bold text-lg text-gray-900 transition-opacity",
            collapsed ? "opacity-0" : "opacity-100"
          )}>
            Dashboard
          </h2>
        </div>
        <div className="p-4 text-center text-gray-600">
          {!collapsed && <p>Select a restaurant to manage</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-white border-r border-gray-200 h-full transition-all duration-300 relative",
      collapsed ? "w-16" : "w-64"
    )}>
      {controlledCollapsed === undefined && (
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleCollapse}
          className="absolute -right-3 top-4 h-6 w-6 rounded-full border bg-white z-10"
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </Button>
      )}
      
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
          const active = isActive(item.href, item.fallback, item.exact);
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors group",
                active 
                  ? "bg-green-100 text-green-700" 
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn("h-5 w-5", collapsed ? "" : "mr-3")} />
              {!collapsed && <span>{item.label}</span>}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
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
