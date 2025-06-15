
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, CheckCircle, AlertCircle, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface RestaurantClaim {
  id: string;
  restaurant_id: string;
  status: string;
  created_at: string;
  restaurants?: {
    id: string;
    name: string;
    address: string;
    city: string;
  };
}

interface RestaurantOverviewProps {
  pendingClaims?: RestaurantClaim[];
}

const RestaurantOverview = ({ pendingClaims = [] }: RestaurantOverviewProps) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Restaurant Overview</h1>
      </div>

      {/* Pending Claims Section */}
      {pendingClaims.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Pending Claims</h2>
          {pendingClaims.map((claim) => (
            <Card key={claim.id} className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="font-medium text-yellow-900">Claim Under Review</p>
                    {claim.restaurants && (
                      <p className="text-sm text-yellow-700">
                        {claim.restaurants.name} - {claim.restaurants.address}, {claim.restaurants.city}
                      </p>
                    )}
                  </div>
                </div>
                <p className="text-sm text-yellow-800 mb-2">
                  Your restaurant claim is being reviewed by our team. We'll notify you once approved.
                </p>
                <p className="text-xs text-yellow-600">
                  Submitted on {new Date(claim.created_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-green-200 hover:border-green-300 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <Plus className="h-5 w-5" />
              Add New Restaurant
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Add a new restaurant to our platform and claim ownership.
            </p>
            <Button 
              onClick={() => navigate('/add-restaurant')}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              Add Restaurant
            </Button>
          </CardContent>
        </Card>

        <Card className="border-blue-200 hover:border-blue-300 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <Search className="h-5 w-5" />
              Search & Claim
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Find your existing restaurant and claim ownership.
            </p>
            <Button 
              onClick={() => navigate('/claim-restaurant-search')}
              variant="outline"
              className="w-full border-blue-300 text-blue-700 hover:bg-blue-50"
            >
              Search & Claim
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Welcome Message */}
      <Card>
        <CardHeader>
          <CardTitle>Welcome to Your Restaurant Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            From here you can manage your restaurant's profile, menu, reviews, and more. 
            Once your restaurant claims are approved, you'll have access to all management features.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RestaurantOverview;
