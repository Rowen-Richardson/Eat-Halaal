
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  MapPin, 
  Phone, 
  MessageCircle, 
  ShoppingBag,
  ExternalLink,
  Globe
} from 'lucide-react';
import { formatPhoneNumber } from '@/utils/formatUtils';

interface RestaurantActionsProps {
  restaurant: {
    address: string;
    phone?: string;
    website?: string;
    whatsapp_number?: string;
    order_url?: string;
    name: string;
  };
}

const RestaurantActions = ({ restaurant }: RestaurantActionsProps) => {
  const handleDirections = () => {
    const encodedAddress = encodeURIComponent(restaurant.address);
    window.open(`https://maps.google.com/?q=${encodedAddress}`, '_blank');
  };

  const handleCall = () => {
    if (restaurant.phone) {
      window.open(`tel:${restaurant.phone}`, '_self');
    }
  };

  const handleWhatsApp = () => {
    if (restaurant.whatsapp_number) {
      const formattedNumber = formatPhoneNumber(restaurant.whatsapp_number);
      const message = encodeURIComponent(`Hi! I'm interested in ${restaurant.name}`);
      window.open(`https://wa.me/${formattedNumber.replace('+', '')}?text=${message}`, '_blank');
    }
  };

  const handleOrderNow = () => {
    if (restaurant.order_url) {
      window.open(restaurant.order_url, '_blank');
    }
  };

  const handleWebsite = () => {
    if (restaurant.website) {
      const url = restaurant.website.startsWith('http') 
        ? restaurant.website 
        : `https://${restaurant.website}`;
      window.open(url, '_blank');
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-2 gap-3">
          <Button 
            onClick={handleDirections}
            variant="outline" 
            className="flex items-center gap-2"
          >
            <MapPin className="h-4 w-4" />
            Directions
          </Button>

          {restaurant.phone && (
            <Button 
              onClick={handleCall}
              variant="outline" 
              className="flex items-center gap-2"
            >
              <Phone className="h-4 w-4" />
              Call
            </Button>
          )}

          {restaurant.whatsapp_number && (
            <Button 
              onClick={handleWhatsApp}
              variant="outline" 
              className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </Button>
          )}

          {restaurant.order_url && (
            <Button 
              onClick={handleOrderNow}
              className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700"
            >
              <ShoppingBag className="h-4 w-4" />
              Order Now
            </Button>
          )}

          {restaurant.website && (
            <Button 
              onClick={handleWebsite}
              variant="outline" 
              className="flex items-center gap-2 col-span-2"
            >
              <Globe className="h-4 w-4" />
              Visit Website
              <ExternalLink className="h-3 w-3 ml-1" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RestaurantActions;
