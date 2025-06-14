
import { supabase } from '@/integrations/supabase/client';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  existingRestaurant?: {
    id: string;
    name: string;
    address: string;
    city: string;
    province: string;
  };
}

export const checkForDuplicateRestaurant = async (
  name: string,
  address: string,
  city: string,
  province: string
): Promise<DuplicateCheckResult> => {
  try {
    // Normalize the inputs for comparison
    const normalizedName = name.trim().toLowerCase();
    const normalizedAddress = address.trim().toLowerCase();
    const normalizedCity = city.trim().toLowerCase();
    const normalizedProvince = province.trim().toLowerCase();

    // Check for exact name and address match
    const { data: exactMatch, error: exactError } = await supabase
      .from('restaurants')
      .select('id, name, address, city, province')
      .ilike('name', normalizedName)
      .ilike('address', normalizedAddress)
      .ilike('city', normalizedCity)
      .ilike('province', normalizedProvince);

    if (exactError) {
      console.error('Error checking for exact duplicate:', exactError);
      return { isDuplicate: false };
    }

    if (exactMatch && exactMatch.length > 0) {
      return {
        isDuplicate: true,
        existingRestaurant: exactMatch[0]
      };
    }

    // Check for similar name and same address (in case of slight name variations)
    const { data: similarMatch, error: similarError } = await supabase
      .from('restaurants')
      .select('id, name, address, city, province')
      .ilike('address', normalizedAddress)
      .ilike('city', normalizedCity)
      .ilike('province', normalizedProvince);

    if (similarError) {
      console.error('Error checking for similar duplicate:', similarError);
      return { isDuplicate: false };
    }

    if (similarMatch && similarMatch.length > 0) {
      // Check if any of the similar matches have a name that's very close
      const potentialDuplicate = similarMatch.find(restaurant => {
        const existingName = restaurant.name.toLowerCase();
        return (
          existingName.includes(normalizedName) || 
          normalizedName.includes(existingName) ||
          levenshteinDistance(normalizedName, existingName) <= 2
        );
      });

      if (potentialDuplicate) {
        return {
          isDuplicate: true,
          existingRestaurant: potentialDuplicate
        };
      }
    }

    return { isDuplicate: false };
  } catch (error) {
    console.error('Error in duplicate check:', error);
    return { isDuplicate: false };
  }
};

// Simple Levenshtein distance implementation for fuzzy string matching
const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
};
