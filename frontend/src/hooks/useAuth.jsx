import { useState, useEffect, createContext, useContext } from 'react';
import supabase from '@/lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check for existing session immediately on mount
    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile, error: profileErr } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
          if (profileErr) {
            console.error('Profile fetch failed:', profileErr);
            setUser(session.user);
          } else {
            setUser(profile ? { ...session.user, ...profile } : session.user);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Session check failed:', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initSession();

    // 2. Listen for auth changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        if (session?.user) {
          const { data: profile, error: profileErr } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
          if (profileErr) {
            console.error('Profile fetch failed:', profileErr);
            setUser(session.user);
          } else {
            setUser(profile ? { ...session.user, ...profile } : session.user);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Auth state change failed:', err);
        setUser(session?.user || null);
      } finally {
        // Ensure loading is always set to false, even on errors
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { success: false, error: error.message };
      return { success: true, data };
    } finally {
      // Ensure loading is set to false even if there's an unexpected error
      setLoading(false);
    }
  };

  const signup = async (email, password, name) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password, 
        options: { data: { name } } 
      });
      if (error) return { success: false, error: error.message };

      // Create profile for the new user
      if (data?.user?.id) {
        const { error: profileErr } = await supabase.from('profiles').insert({
          id: data.user.id,
          name: name,
          email: email,
          initials: name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
          trust_score: 100,
          joined_date: new Date().toISOString().split('T')[0]
        });

        if (profileErr) {
          console.error('Profile creation failed:', profileErr);
          // Don't return error here as the auth user was still created
        }
      }

      return { success: true, data };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
