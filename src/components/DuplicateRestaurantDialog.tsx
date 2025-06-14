
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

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
}

const DuplicateRestaurantDialog: React.FC<DuplicateRestaurantDialogProps> = ({
  isOpen,
  onClose,
  onContinue,
  existingRestaurant
}) => {
  // Don't render the dialog if existingRestaurant is null
  if (!existingRestaurant) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Potential Duplicate Restaurant
          </DialogTitle>
          <DialogDescription>
            We found a restaurant that appears to be similar to the one you're trying to add.
          </DialogDescription>
        </DialogHeader>
        
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Existing Restaurant:</strong><br />
            <strong>Name:</strong> {existingRestaurant.name}<br />
            <strong>Address:</strong> {existingRestaurant.address}<br />
            <strong>City:</strong> {existingRestaurant.city}, {existingRestaurant.province}
          </AlertDescription>
        </Alert>

        <div className="text-sm text-gray-600">
          <p>
            To maintain the quality of our platform, we avoid duplicate listings. 
            Please verify that your restaurant is different from the one shown above.
          </p>
          <p className="mt-2">
            If this is indeed a different restaurant, you can continue with the submission. 
            If it's the same restaurant, please contact us to claim the existing listing.
          </p>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            Cancel Submission
          </Button>
          <Button
            onClick={onContinue}
            className="flex-1 bg-amber-600 hover:bg-amber-700"
          >
            Continue Anyway
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DuplicateRestaurantDialog;
