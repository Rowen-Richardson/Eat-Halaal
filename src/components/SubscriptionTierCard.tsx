
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';

interface SubscriptionTierCardProps {
  title: string;
  price: string;
  description: string;
  features: string[];
  isCurrentTier?: boolean;
  isPopular?: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

const SubscriptionTierCard = ({
  title,
  price,
  description,
  features,
  isCurrentTier = false,
  isPopular = false,
  onSelect,
  disabled = false
}: SubscriptionTierCardProps) => {
  return (
    <Card className={`relative ${isPopular ? 'border-orange-500 shadow-lg' : ''} ${isCurrentTier ? 'border-green-500' : ''}`}>
      {isPopular && (
        <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-orange-500">
          Most Popular
        </Badge>
      )}
      {isCurrentTier && (
        <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-green-500">
          Current Plan
        </Badge>
      )}
      
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-bold">{title}</CardTitle>
        <div className="text-3xl font-bold text-green-600">
          {price}
          {price !== 'Free' && <span className="text-sm font-normal text-gray-500">/month</span>}
        </div>
        <p className="text-gray-600">{description}</p>
      </CardHeader>
      
      <CardContent>
        <ul className="space-y-3 mb-6">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
        
        <Button 
          onClick={onSelect}
          disabled={disabled || isCurrentTier}
          className="w-full"
          variant={isCurrentTier ? "outline" : "default"}
        >
          {isCurrentTier ? 'Current Plan' : disabled ? 'Coming Soon' : 'Select Plan'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default SubscriptionTierCard;
