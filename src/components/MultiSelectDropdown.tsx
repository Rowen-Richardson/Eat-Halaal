
import React, { useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';

interface Option {
  value: string;
  label: string;
}

interface MultiSelectDropdownProps {
  options?: Option[];
  selectedValues?: string[];
  onSelectionChange: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
}

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  options = [],
  selectedValues = [],
  onSelectionChange,
  placeholder = 'Select options...',
  searchPlaceholder = 'Search options...'
}) => {
  const [open, setOpen] = useState(false);

  // Early return if no options provided
  if (!options || !Array.isArray(options) || options.length === 0) {
    return (
      <div className="space-y-2">
        <Button
          variant="outline"
          disabled
          className="w-full justify-between h-auto min-h-10 p-2"
        >
          <span className="text-muted-foreground">No options available</span>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </div>
    );
  }

  // Ensure we have valid arrays after checking options exist
  const safeSelectedValues = Array.isArray(selectedValues) ? selectedValues : [];

  const handleSelect = (currentValue: string) => {
    console.log('Selecting:', currentValue);
    const newSelection = safeSelectedValues.includes(currentValue)
      ? safeSelectedValues.filter(v => v !== currentValue)
      : [...safeSelectedValues, currentValue];
    
    onSelectionChange(newSelection);
  };

  const handleRemove = (value: string, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    console.log('Removing:', value);
    onSelectionChange(safeSelectedValues.filter(v => v !== value));
  };

  const selectedOptions = options.filter(option => 
    option && option.value && safeSelectedValues.includes(option.value)
  );

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-auto min-h-10 p-2 hover:bg-gray-50"
          >
            <div className="flex flex-wrap gap-1 flex-1">
              {selectedOptions.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : (
                selectedOptions.map((option) => (
                  <Badge
                    key={option.value}
                    variant="secondary"
                    className="flex items-center gap-1 bg-green-100 text-green-800 hover:bg-green-200"
                  >
                    <span>{option.label}</span>
                    <button
                      type="button"
                      className="ml-1 hover:text-red-600"
                      onClick={(e) => handleRemove(option.value, e)}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))
              )}
            </div>
            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 bg-white border shadow-lg z-[1000]" align="start" side="bottom" style={{ width: 'var(--radix-popover-trigger-width)' }}>
          <Command>
            <CommandInput 
              placeholder={searchPlaceholder} 
              className="h-9 border-0 focus:ring-0"
            />
            <CommandList className="max-h-64 overflow-y-auto">
              <CommandEmpty>No options found.</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={(value) => {
                      handleSelect(value);
                    }}
                    className="cursor-pointer hover:bg-accent flex items-center gap-2 px-3 py-2"
                  >
                    <Check
                      className={`h-4 w-4 ${
                        safeSelectedValues.includes(option.value) ? 'opacity-100 text-green-600' : 'opacity-0'
                      }`}
                    />
                    <span className="flex-1">{option.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default MultiSelectDropdown;
