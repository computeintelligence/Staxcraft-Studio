import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '@/api/supabaseClient';
import { isOwnerAccount } from '@/lib/access';

const AuthContext = createContext();

const PROFILE_COLUMNS = 'id, email, full_name, role, avatar_url, created_date';

function authName(authUser) {
  const email = authUser?.email || '';
  return authUser?.user_metadata?.full_name || email.split('@')[0] || 'Your workspace';
}

function toUser(session, profile) {
  const authUser = session?.user;
  if (!authUser) return null;
  const owner = isOwnerAccount({ email: authUser.email });
  return {
    id: authUser.id,
    email: authUser.email || '',
    full_name: profile?.full_name || authName(authUser),
    role: owner ? 'admin' : profile?.role || 'user',
    // A paid plan is set on the account by the studio; the profile row is
    // editable by its owner, so a plan kept there could be self-granted.
    plan: owner ? 'pro' : String(authUser.app_metadata?.plan || ''),
    avatar_url: profile?.avatar_url || null,
    created_date: profile?.created_date || authUser.created_at,
  };
}

/**
 * Supabase email/password session. The provider starts empty, resolves the
 * stored session on load, and follows sign-in/sign-out events. The matching
 * `users` row supplies the role (admin gates the developer controls) and the
 * uploaded profile photo.
 */
export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setIsLoadingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setIsLoadingAuth(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser) return null;
    const { data, error } = await supabase
      .from('users')
      .select(PROFILE_COLUMNS)
      .eq('id', authUser.id)
      .maybeSingle();
    if (error) throw error;
    if (data) return data;

    // First sign-in: keep a profile row so the photo and role have somewhere to live.
    const row = { id: authUser.id, email: authUser.email || '', full_name: authName(authUser) };
    const { data: created, error: insertError } = await supabase
      .from('users')
      .insert(row)
      .select(PROFILE_COLUMNS)
      .single();
    if (insertError) return { ...row, role: 'user', avatar_url: null };
    return created;
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setProfile(null);
      return undefined;
    }
    let mounted = true;
    loadProfile(session.user)
      .then((next) => {
        if (mounted) setProfile(next);
      })
      .catch(() => {
        if (mounted) setProfile(null);
      });
    return () => {
      mounted = false;
    };
  }, [session, loadProfile]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return null;
    const next = await loadProfile(session.user);
    setProfile(next);
    return next;
  }, [session, loadProfile]);

  const user = toUser(session, profile);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        isAdmin: user?.role === 'admin',
        isAuthenticated: Boolean(user),
        isLoadingAuth,
        isLoadingPublicSettings: false,
        authError: null,
        appPublicSettings: null,
        authChecked: !isLoadingAuth,
        logout,
        refreshProfile,
        navigateToLogin: () => {
          window.location.assign('/login');
        },
        checkUserAuth: async () => toUser((await supabase.auth.getSession()).data.session, profile),
        checkAppState: async () => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
