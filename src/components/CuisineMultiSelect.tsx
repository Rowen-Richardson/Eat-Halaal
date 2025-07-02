
import React, { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface CuisineMultiSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}

const cuisineOptions = [
  'Indian',
  'Portuguese',
  'Cape Malay',
  'Turkish',
  'Korean',
  'Italian',
  'Mediterranean',
  'Middle Eastern',
  'Pakistani',
  'Moroccan',
  'Lebanese',
  'Thai',
  'Chinese',
  'Mexican',
  'American',
  'African',
  'Fusion',
  'Seafood',
  'Steakhouse',
  'Pizza',
  'Burgers',
  'Sushi',
  'Fast Food',
  'Bakery',
  'Desserts'
];

const CuisineMultiSelect = ({ value, onChange, placeholder = "Select cuisine types..." }: CuisineMultiSelectProps) => {
  const [open, setOpen] = useState(false);

  const handleToggle = (cuisine: string) => {
    const newValue = value.includes(cuisine)
      ? value.filter(item => item !== cuisine)
      : [...value, cuisine];
    onChange(newValue);
  };

  const displayValue = value.length > 0 
    ? value.length === 1 
      ? value[0] 
      : `${value.length} cuisines selected`
    : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between h-10"
        >
          <span className="truncate">{displayValue}</span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <div className="max-h-60 overflow-auto p-2">
          {cuisineOptions.map((cuisine) => (
            <div key={cuisine} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded">
              <Checkbox
                id={cuisine}
                checked={value.includes(cuisine)}
                onCheckedChange={() => handleToggle(cuisine)}
              />
              <Label
                htmlFor={cuisine}
                className="text-sm font-normal cursor-pointer flex-1"
              >
                {cuisine}
              </Label>
            </div>
          ))}
        </div>
        {value.length > 0 && (
          <div className="border-t p-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onChange([])}
              className="w-full text-gray-600"
            >
              Clear all
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default CuisineMultiSelect;
