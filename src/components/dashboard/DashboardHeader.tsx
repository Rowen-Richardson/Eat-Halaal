
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Edit, Menu, MessageSquare, Star, Calendar } from 'lucide-react';

interface DashboardHeaderProps {
  restaurant: any;
  subscription: any;
}

const DashboardHeader = ({ restaurant, subscription }: DashboardHeaderProps) => {
  if (!restaurant) return null;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">{restaurant.name}</h1>
              <div className="flex gap-2">
                {restaurant.is_verified && (
                  <Badge className="bg-green-100 text-green-800">Verified</Badge>
                )}
                {restaurant.is_halaal_certified && (
                  <Badge className="bg-blue-100 text-blue-800">Halaal Certified</Badge>
                )}
                <Badge variant={restaurant.is_active ? "default" : "secondary"}>
                  {restaurant.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
            
            <p className="text-gray-600 mb-4">{restaurant.description}</p>
            
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>{restaurant.address}, {restaurant.city}</span>
              <span>•</span>
              <span>{restaurant.cuisine_type}</span>
              {restaurant.average_rating > 0 && (
                <>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span>{restaurant.average_rating.toFixed(1)} ({restaurant.total_reviews} reviews)</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to={`/restaurant/edit/${restaurant.id}`}>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            </Link>
            
            <Link to="/menu/edit">
              <Button variant="outline" size="sm">
                <Menu className="h-4 w-4 mr-2" />
                Manage Menu
              </Button>
            </Link>
            
            <Link to="/reviews/manage">
              <Button variant="outline" size="sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                Manage Reviews
              </Button>
            </Link>
            
            <Link to="/promotions">
              <Button variant="outline" size="sm">
                <Calendar className="h-4 w-4 mr-2" />
                Promotions
              </Button>
            </Link>
          </div>
        </div>

        {subscription && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium">Subscription: </span>
                <Badge className="ml-2">{subscription.tier}</Badge>
              </div>
              {subscription.end_date && (
                <span className="text-sm text-gray-500">
                  Expires: {new Date(subscription.end_date).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DashboardHeader;
