import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Globally redirects any incoming Supabase recovery links to the Auth page.
 * Handles both search (?type=recovery) and hash (#...&type=recovery) params.
 */
const RecoveryRedirect: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Parse both search params and hash params for `type=recovery`
    const searchParams = new URLSearchParams(location.search);
    const hashParams = new URLSearchParams((location.hash || '').replace('#', '?'));

    const typeFromSearch = searchParams.get('type');
    const typeFromHash = hashParams.get('type');
    const isRecovery = typeFromSearch === 'recovery' || typeFromHash === 'recovery';

    // If we detect a recovery link and we're not on /auth, redirect there and preserve the hash
    if (isRecovery && location.pathname !== '/auth') {
      // Preserve Supabase hash tokens to keep the session intact
      const hash = location.hash || '';
      navigate(`/auth?type=recovery${hash}`, { replace: true });
    }
  }, [location, navigate]);

  return null;
};

export default RecoveryRedirect;
