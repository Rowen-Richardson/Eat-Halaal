
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  CreditCard, 
  Download, 
  Receipt, 
  TrendingUp,
  Calendar,
  DollarSign,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface PaymentReceipt {
  id: string;
  amount: number;
  type: string;
  description: string;
  payment_reference: string;
  receipt_url: string;
  created_at: string;
}

interface PaymentsManagerProps {
  restaurant: any;
}

const PaymentsManager = ({ restaurant }: PaymentsManagerProps) => {
  const [receipts, setReceipts] = useState<PaymentReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const paymentTypes = {
    subscription: 'Subscription',
    promotion: 'Promotion',
    featured_listing: 'Featured Listing',
    premium_support: 'Premium Support'
  };

  useEffect(() => {
    fetchPaymentReceipts();
  }, [restaurant?.id]);

  const fetchPaymentReceipts = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_receipts')
        .select('*')
        .eq('restaurant_id', restaurant.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReceipts(data || []);
    } catch (error) {
      console.error('Error fetching payment receipts:', error);
      toast.error('Failed to load payment history');
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = (receipt: PaymentReceipt) => {
    if (receipt.receipt_url) {
      window.open(receipt.receipt_url, '_blank');
    } else {
      // Generate a simple receipt
      const receiptContent = `
        RECEIPT
        --------
        Restaurant: ${restaurant.name}
        Description: ${receipt.description}
        Amount: R${receipt.amount.toFixed(2)}
        Date: ${format(new Date(receipt.created_at), 'dd/MM/yyyy HH:mm')}
        Reference: ${receipt.payment_reference || 'N/A'}
      `;
      
      const blob = new Blob([receiptContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${receipt.id}.txt`;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  const filteredReceipts = filter === 'all' 
    ? receipts 
    : receipts.filter(receipt => receipt.type === filter);

  const totalSpent = receipts.reduce((sum, receipt) => sum + receipt.amount, 0);
  const thisMonthSpent = receipts
    .filter(receipt => 
      new Date(receipt.created_at).getMonth() === new Date().getMonth() &&
      new Date(receipt.created_at).getFullYear() === new Date().getFullYear()
    )
    .reduce((sum, receipt) => sum + receipt.amount, 0);

  if (loading) {
    return <div className="flex justify-center p-8">Loading payment history...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payments & Billing</h2>
          <p className="text-gray-600">Manage your subscription and view payment history</p>
        </div>
      </div>

      {/* Payment Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <CreditCard className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-600">R{totalSpent.toFixed(0)}</p>
            <p className="text-sm text-gray-600">Total Spent</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-600">R{thisMonthSpent.toFixed(0)}</p>
            <p className="text-sm text-gray-600">This Month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Receipt className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-purple-600">{receipts.length}</p>
            <p className="text-sm text-gray-600">Total Receipts</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-orange-600 capitalize">{restaurant.subscription_tier}</p>
            <p className="text-sm text-gray-600">Current Plan</p>
          </CardContent>
        </Card>
      </div>

      {/* Current Subscription */}
      <Card>
        <CardHeader>
          <CardTitle>Current Subscription</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
            <div>
              <h3 className="text-lg font-semibold capitalize">{restaurant.subscription_tier} Plan</h3>
              <p className="text-gray-600">
                {restaurant.subscription_tier === 'basic' && 'Basic listing with standard features'}
                {restaurant.subscription_tier === 'premium' && 'Enhanced visibility and analytics'}
                {restaurant.subscription_tier === 'super_hot' && 'Maximum exposure with all premium features'}
              </p>
              {restaurant.subscription_end && (
                <p className="text-sm text-gray-500">
                  Expires: {format(new Date(restaurant.subscription_end), 'dd MMM yyyy')}
                </p>
              )}
            </div>
            <div className="text-right">
              <Badge className="bg-green-100 text-green-800 mb-2">Active</Badge>
              <p className="text-lg font-bold">
                {restaurant.subscription_tier === 'basic' && 'R99/month'}
                {restaurant.subscription_tier === 'premium' && 'R299/month'}
                {restaurant.subscription_tier === 'super_hot' && 'R599/month'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Payment History</CardTitle>
            <div className="flex gap-2">
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payments</SelectItem>
                  {Object.entries(paymentTypes).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredReceipts.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Payment History</h3>
              <p className="text-gray-600">Your payment history will appear here once you make transactions.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReceipts.map((receipt) => (
                  <TableRow key={receipt.id}>
                    <TableCell>
                      {format(new Date(receipt.created_at), 'dd MMM yyyy')}
                    </TableCell>
                    <TableCell>{receipt.description}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {paymentTypes[receipt.type as keyof typeof paymentTypes] || receipt.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      R{receipt.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {receipt.payment_reference || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadReceipt(receipt)}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Receipt
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      {restaurant.subscription_tier !== 'super_hot' && (
        <Card>
          <CardHeader>
            <CardTitle>Upgrade Your Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {restaurant.subscription_tier !== 'premium' && (
                <div className="p-4 border border-gray-200 rounded-lg">
                  <h3 className="text-lg font-semibold mb-2">Premium Plan</h3>
                  <p className="text-gray-600 mb-3">Enhanced visibility, detailed analytics, and priority support</p>
                  <p className="text-2xl font-bold mb-3">R299/month</p>
                  <Button className="w-full">Upgrade to Premium</Button>
                </div>
              )}
              
              <div className="p-4 border border-gray-200 rounded-lg bg-gradient-to-br from-orange-50 to-red-50">
                <h3 className="text-lg font-semibold mb-2">Super Hot Plan</h3>
                <p className="text-gray-600 mb-3">Maximum exposure, advanced features, and dedicated support</p>
                <p className="text-2xl font-bold mb-3">R599/month</p>
                <Button className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
                  Upgrade to Super Hot
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PaymentsManager;
