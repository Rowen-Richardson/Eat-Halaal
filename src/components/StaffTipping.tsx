
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Heart, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  photo_url?: string;
  tip_enabled: boolean;
}

interface StaffTippingProps {
  staffMembers: StaffMember[];
  restaurantName: string;
}

const StaffTipping = ({ staffMembers, restaurantName }: StaffTippingProps) => {
  const { user } = useAuth();
  const [selectedStaff, setSelectedStaff] = useState<string>('');
  const [tipAmount, setTipAmount] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  const tipAmountOptions = [
    { value: '10', label: 'R10' },
    { value: '20', label: 'R20' },
    { value: '50', label: 'R50' },
    { value: '100', label: 'R100' },
    { value: 'custom', label: 'Custom' }
  ];

  const handleTip = async () => {
    if (!user) {
      toast.error('Please sign in to tip staff');
      return;
    }

    if (!selectedStaff || !tipAmount) {
      toast.error('Please select staff member and tip amount');
      return;
    }

    const amount = parseFloat(tipAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid tip amount');
      return;
    }

    setProcessing(true);
    try {
      const { error } = await supabase
        .from('tips')
        .insert({
          user_id: user.id,
          staff_id: selectedStaff,
          amount: amount,
          status: 'pending'
        });

      if (error) throw error;

      toast.success('Tip sent successfully! Payment processing...');
      setSelectedStaff('');
      setTipAmount('');
    } catch (error) {
      console.error('Error processing tip:', error);
      toast.error('Failed to process tip');
    } finally {
      setProcessing(false);
    }
  };

  const enabledStaff = staffMembers.filter(staff => staff.tip_enabled);

  if (enabledStaff.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-red-500" />
          Tip Our Amazing Staff
        </CardTitle>
        <p className="text-sm text-gray-600">
          Show appreciation for exceptional service at {restaurantName}
        </p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Staff Selection */}
        <div>
          <Label htmlFor="staff">Select Staff Member</Label>
          <Select value={selectedStaff} onValueChange={setSelectedStaff}>
            <SelectTrigger>
              <SelectValue placeholder="Choose who to tip" />
            </SelectTrigger>
            <SelectContent>
              {enabledStaff.map(staff => (
                <SelectItem key={staff.id} value={staff.id}>
                  <div className="flex items-center gap-2">
                    {staff.photo_url ? (
                      <img 
                        src={staff.photo_url} 
                        alt={staff.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs">
                        {staff.name.charAt(0)}
                      </div>
                    )}
                    <span>{staff.name} - {staff.role}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tip Amount Selection */}
        <div>
          <Label htmlFor="amount">Tip Amount</Label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {tipAmountOptions.slice(0, -1).map(option => (
              <Button
                key={option.value}
                variant={tipAmount === option.value ? "default" : "outline"}
                onClick={() => setTipAmount(option.value)}
                className="text-sm"
              >
                {option.label}
              </Button>
            ))}
          </div>
          
          <div className="mt-2">
            <Input
              type="number"
              placeholder="Custom amount (R)"
              value={tipAmount === 'custom' || !tipAmountOptions.some(opt => opt.value === tipAmount) ? tipAmount : ''}
              onChange={(e) => setTipAmount(e.target.value)}
              min="1"
              step="1"
            />
          </div>
        </div>

        {/* Payment Method Info */}
        <div className="bg-blue-50 p-3 rounded-lg text-sm">
          <p className="font-medium text-blue-900">How it works:</p>
          <ul className="text-blue-800 mt-1 space-y-1">
            <li>• Tips are processed securely via PayFast</li>
            <li>• 100% of your tip goes to the staff member</li>
            <li>• You'll receive a payment confirmation</li>
          </ul>
        </div>

        {/* Submit Button */}
        <Button 
          onClick={handleTip}
          disabled={processing || !selectedStaff || !tipAmount || !user}
          className="w-full"
        >
          {processing ? (
            'Processing...'
          ) : (
            <>
              <Heart className="h-4 w-4 mr-2" />
              Send Tip of R{tipAmount || '0'}
            </>
          )}
        </Button>

        {!user && (
          <p className="text-sm text-gray-600 text-center">
            Please sign in to tip staff members
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default StaffTipping;
