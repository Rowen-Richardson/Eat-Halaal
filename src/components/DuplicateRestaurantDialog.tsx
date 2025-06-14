
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, AlertTriangle } from 'lucide-react';

interface DuplicateRestaurantDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
  existingRestaurant: {
    id: string;
    name: string;
    address: string;
    city: string;
    province: string;
  } | null;
  newRestaurantName: string;
}

const DuplicateRestaurantDialog: React.FC<DuplicateRestaurantDialogProps> = ({
  isOpen,
  onClose,
  onContinue,
  existingRestaurant,
  newRestaurantName
}) => {
  if (!existingRestaurant) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
            Possible Duplicate Restaurant Found
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            We found a restaurant that might be the same as the one you're trying to add. 
            Please review the details below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Restaurant you're adding:</h4>
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-3">
                <p className="font-medium text-green-800">{newRestaurantName}</p>
              </CardContent>
            </Card>
          </div>

          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Existing restaurant in our database:</h4>
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="p-3">
                <h5 className="font-medium text-amber-800">{existingRestaurant.name}</h5>
                <div className="flex items-center gap-1 text-sm text-amber-700 mt-1">
                  <MapPin className="h-3 w-3" />
                  <span>{existingRestaurant.address}, {existingRestaurant.city}, {existingRestaurant.province}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h5 className="font-medium text-blue-800 mb-2">What you can do:</h5>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• If this is the same restaurant, please don't continue - it's already listed!</li>
              <li>• If this is a different restaurant (different branch, similar name, etc.), you can continue</li>
              <li>• If you're unsure, you can check the existing listing first</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            onClick={() => window.open(`/restaurants/${existingRestaurant.id}`, '_blank')}
            className="flex-1"
          >
            View Existing Restaurant
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={onContinue}
            className="flex-1 bg-gradient-to-r from-green-500 to-amber-500 hover:from-green-600 hover:to-amber-600 text-white border-0"
          >
            Continue Anyway
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DuplicateRestaurantDialog;
