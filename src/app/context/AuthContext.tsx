import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../../lib/supabase';
import type { Session } from '@supabase/supabase-js';

export interface User {
  id: string;
  fullName: string;
  email: string;
  country: string;
  university: string;
  profileImage?: string;
  profession?: string;
  skills?: string[];
  interests?: string[];
  bio?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Omit<User, 'id'> & { password: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Map Supabase profile row to our User interface
function mapProfile(profile: any): User {
  return {
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    country: profile.country || '',
    university: profile.university || '',
    profileImage: profile.profile_image || '',
    profession: profile.profession || 'Student',
    skills: profile.skills || [],
    interests: profile.interests || [],
    bio: profile.bio || '',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch profile from Supabase for a given user ID
  async function fetchProfile(userId: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return mapProfile(data);
  }

  // Listen to auth state changes (auto-restore session on refresh)
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchProfile(session.user.id).then((profile) => {
          setUser(profile);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session: Session | null) => {
        if (session?.user) {
          const profile = await fetchProfile(session.user.id);
          setUser(profile);
        } else {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const register = async (userData: Omit<User, 'id'> & { password: string }): Promise<boolean> => {
    const { data, error } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: { full_name: userData.fullName },
      },
    });

    if (error) {
      console.error('Registration error:', error.message);
      throw new Error(error.message);
    }
    if (!data.user) {
      throw new Error('Registration failed. Please try again.');
    }

    // Update the profile with additional fields
    // (The trigger creates a basic profile; we update it with full data)
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        full_name: userData.fullName,
        country: userData.country,
        university: userData.university,
        profile_image: userData.profileImage || '',
        profession: 'Student',
        skills: [],
        interests: [],
        bio: '',
      })
      .eq('id', data.user.id);

    if (profileError) {
      console.error('Profile update error:', profileError.message);
    }

    const profile = await fetchProfile(data.user.id);
    setUser(profile);
    return true;
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Login error:', error.message);
      throw new Error(error.message);
    }
    if (!data.user) {
      throw new Error('Login failed. Please try again.');
    }

    const profile = await fetchProfile(data.user.id);
    setUser(profile);
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const updateProfile = async (userData: Partial<User>) => {
    if (!user) return;

    // Map our User fields to Supabase column names
    const updateData: any = {};
    if (userData.fullName !== undefined) updateData.full_name = userData.fullName;
    if (userData.email !== undefined) updateData.email = userData.email;
    if (userData.country !== undefined) updateData.country = userData.country;
    if (userData.university !== undefined) updateData.university = userData.university;
    if (userData.profileImage !== undefined) updateData.profile_image = userData.profileImage;
    if (userData.profession !== undefined) updateData.profession = userData.profession;
    if (userData.skills !== undefined) updateData.skills = userData.skills;
    if (userData.interests !== undefined) updateData.interests = userData.interests;
    if (userData.bio !== undefined) updateData.bio = userData.bio;

    const { error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', user.id);

    if (error) {
      console.error('Update profile error:', error.message);
      return;
    }

    // Update local state
    setUser({ ...user, ...userData });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
