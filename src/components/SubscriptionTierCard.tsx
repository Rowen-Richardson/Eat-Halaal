
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Flame, Zap } from 'lucide-react';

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
  const getIcon = () => {
    const titleLower = title.toLowerCase();
    switch (titleLower) {
      case 'basic':
        return <Crown className="h-6 w-6 text-gray-500" />;
      case "sizzlin'":
      case 'sizzlin':
      case 'sizzling':
        return <Flame className="h-6 w-6 text-orange-500" />;
      case 'super hot':
      case 'super_hot':
        return <Zap className="h-6 w-6 text-red-500" />;
      default:
        return <Crown className="h-6 w-6 text-gray-500" />;
    }
  };

  const getBorderColor = () => {
    if (isCurrentTier) return 'border-green-500';
    if (isPopular) return 'border-orange-500';
    return 'border-gray-200';
  };

  const getBackgroundColor = () => {
    if (isCurrentTier) return 'bg-green-50';
    if (isPopular) return 'bg-orange-50';
    return 'bg-white';
  };

  const formatPrice = (price: string) => {
    if (price === 'Free' || price === 'R0') return 'Free';
    if (price.startsWith('R')) return price;
    return `R${price}`;
  };

  return (
    <Card className={`relative ${getBorderColor()} ${getBackgroundColor()} transition-all hover:shadow-lg`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-orange-500 text-white">Most Popular</Badge>
        </div>
      )}
      
      {isCurrentTier && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-green-500 text-white">Current Plan</Badge>
        </div>
      )}

      <CardHeader className="text-center">
        <div className="flex justify-center mb-2">
          {getIcon()}
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
        <div className="text-3xl font-bold">
          {formatPrice(price)}
          {price !== 'Free' && price !== 'R0' && <span className="text-sm font-normal text-gray-500">/month</span>}
        </div>
        <p className="text-gray-600">{description}</p>
      </CardHeader>

      <CardContent>
        <ul className="space-y-3 mb-6">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2">
              <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>

        <Button 
          onClick={onSelect}
          disabled={disabled || isCurrentTier}
          className={`w-full ${
            isCurrentTier 
              ? 'bg-green-500 hover:bg-green-600' 
              : isPopular 
                ? 'bg-orange-500 hover:bg-orange-600' 
                : ''
          }`}
          variant={isCurrentTier ? 'default' : isPopular ? 'default' : 'outline'}
        >
          {isCurrentTier ? 'Current Plan' : disabled ? 'Coming Soon' : 'Select Plan'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default SubscriptionTierCard;
