
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, X } from 'lucide-react';

interface AdvancedFiltersProps {
  onFiltersChange: (filters: any) => void;
  currentFilters: any;
}

const AdvancedFilters = ({ onFiltersChange, currentFilters }: AdvancedFiltersProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState({
    priceRange: currentFilters.priceRange || [1, 4],
    isHalaalCertified: currentFilters.isHalaalCertified || false,
    isVerified: currentFilters.isVerified || false,
    hasDelivery: currentFilters.hasDelivery || false,
    openNow: currentFilters.openNow || false,
    minRating: currentFilters.minRating || 0,
    maxDistance: currentFilters.maxDistance || 50,
    amenities: currentFilters.amenities || [],
    ...currentFilters
  });

  const priceLabels = ['$', '$$', '$$$', '$$$$'];
  const amenityOptions = [
    'WiFi', 'Parking', 'Wheelchair Accessible', 'Kid Friendly', 
    'Outdoor Seating', 'Takeaway', 'Drive Through', 'Catering'
  ];

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      priceRange: [1, 4],
      isHalaalCertified: false,
      isVerified: false,
      hasDelivery: false,
      openNow: false,
      minRating: 0,
      maxDistance: 50,
      amenities: []
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.isHalaalCertified) count++;
    if (filters.isVerified) count++;
    if (filters.hasDelivery) count++;
    if (filters.openNow) count++;
    if (filters.minRating > 0) count++;
    if (filters.priceRange[0] > 1 || filters.priceRange[1] < 4) count++;
    if (filters.amenities.length > 0) count++;
    return count;
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Filter className="h-4 w-4 mr-2" />
        Advanced Filters
        {getActiveFiltersCount() > 0 && (
          <Badge variant="destructive" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
            {getActiveFiltersCount()}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute top-full left-0 z-50 w-80 mt-2 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Advanced Filters</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear All
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Price Range */}
            <div>
              <Label className="text-sm font-medium">Price Range</Label>
              <div className="mt-2">
                <Slider
                  value={filters.priceRange}
                  onValueChange={(value) => handleFilterChange('priceRange', value)}
                  max={4}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  {priceLabels.map((label, index) => (
                    <span key={index}>{label}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <Label className="text-sm font-medium">Minimum Rating</Label>
              <Select
                value={filters.minRating.toString()}
                onValueChange={(value) => handleFilterChange('minRating', parseInt(value))}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Any Rating</SelectItem>
                  <SelectItem value="3">3+ Stars</SelectItem>
                  <SelectItem value="4">4+ Stars</SelectItem>
                  <SelectItem value="4.5">4.5+ Stars</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quick Filters */}
            <div>
              <Label className="text-sm font-medium">Quick Filters</Label>
              <div className="mt-2 space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="halaal"
                    checked={filters.isHalaalCertified}
                    onCheckedChange={(checked) => handleFilterChange('isHalaalCertified', checked)}
                  />
                  <Label htmlFor="halaal" className="text-sm">Halaal Certified</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="verified"
                    checked={filters.isVerified}
                    onCheckedChange={(checked) => handleFilterChange('isVerified', checked)}
                  />
                  <Label htmlFor="verified" className="text-sm">Verified</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="delivery"
                    checked={filters.hasDelivery}
                    onCheckedChange={(checked) => handleFilterChange('hasDelivery', checked)}
                  />
                  <Label htmlFor="delivery" className="text-sm">Offers Delivery</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="openNow"
                    checked={filters.openNow}
                    onCheckedChange={(checked) => handleFilterChange('openNow', checked)}
                  />
                  <Label htmlFor="openNow" className="text-sm">Open Now</Label>
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div>
              <Label className="text-sm font-medium">Amenities</Label>
              <div className="mt-2 space-y-2">
                {amenityOptions.map((amenity) => (
                  <div key={amenity} className="flex items-center space-x-2">
                    <Checkbox
                      id={amenity}
                      checked={filters.amenities.includes(amenity)}
                      onCheckedChange={(checked) => {
                        const newAmenities = checked
                          ? [...filters.amenities, amenity]
                          : filters.amenities.filter((a: string) => a !== amenity);
                        handleFilterChange('amenities', newAmenities);
                      }}
                    />
                    <Label htmlFor={amenity} className="text-sm">{amenity}</Label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdvancedFilters;
