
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

  const handleSelect = (value: string) => {
    if (safeSelectedValues.includes(value)) {
      onSelectionChange(safeSelectedValues.filter(v => v !== value));
    } else {
      onSelectionChange([...safeSelectedValues, value]);
    }
  };

  const handleRemove = (value: string) => {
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
            className="w-full justify-between h-auto min-h-10 p-2"
          >
            <div className="flex flex-wrap gap-1 flex-1">
              {selectedOptions.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : (
                selectedOptions.map((option) => (
                  <Badge
                    key={option.value}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {option.label}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(option.value);
                      }}
                    />
                  </Badge>
                ))
              )}
            </div>
            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0 bg-white border shadow-lg z-50" align="start">
          <Command>
            <CommandInput placeholder={searchPlaceholder} className="border-0" />
            <CommandList className="max-h-64">
              <CommandEmpty>No options found.</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.label}
                    onSelect={() => handleSelect(option.value)}
                    className="cursor-pointer hover:bg-accent"
                  >
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        safeSelectedValues.includes(option.value) ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    {option.label}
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
