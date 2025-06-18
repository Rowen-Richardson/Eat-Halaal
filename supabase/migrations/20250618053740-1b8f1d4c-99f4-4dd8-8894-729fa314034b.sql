
-- Grant super_hot subscription tier to the admin user's restaurants
UPDATE public.restaurants 
SET subscription_tier = 'super_hot'
WHERE owner_id = (
  SELECT id FROM auth.users 
  WHERE email = 'richardson.rowen@gmail.com'
);

-- Also update any restaurants that might be claimed by this user
UPDATE public.restaurants 
SET subscription_tier = 'super_hot'
WHERE id IN (
  SELECT restaurant_id FROM public.restaurant_claims 
  WHERE user_id = (
    SELECT id FROM auth.users 
    WHERE email = 'richardson.rowen@gmail.com'
  ) AND status = 'approved'
);

-- Ensure the user has admin role (only insert if not exists)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users 
WHERE email = 'richardson.rowen@gmail.com'
AND NOT EXISTS (
  SELECT 1 FROM public.user_roles 
  WHERE user_id = (SELECT id FROM auth.users WHERE email = 'richardson.rowen@gmail.com') 
  AND role = 'admin'::app_role
);

-- Update existing profile or do nothing if it doesn't exist
UPDATE public.profiles 
SET user_type = 'owner'::user_type, full_name = 'Richardson Rowen'
WHERE id = (
  SELECT id FROM auth.users 
  WHERE email = 'richardson.rowen@gmail.com'
);
