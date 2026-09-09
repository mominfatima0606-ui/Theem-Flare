import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User as FirebaseUser, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInWithPopup, 
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import { getUserProfile, saveUserProfile } from '../firebase/services';
import { UserProfile } from '../types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (data: {
    name: string;
    email: string;
    pass: string;
    studentId: string;
    department: string;
    year: string;
    phone: string;
    photoURL?: string;
  }) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  quickLoginAsDemoStudent: () => Promise<void>;
  quickLoginAsAdmin: () => Promise<void>;
  openAuthModal: (mode?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  authModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  const openAuthModal = (mode: 'login' | 'signup' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
  };

  // Sync auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setCurrentUser(fbUser);
      if (fbUser) {
        let profile = await getUserProfile(fbUser.uid);
        if (!profile) {
          // Create initial user profile if absent
          const isDefaultAdmin = fbUser.email === 'admin@theemflare.com' || fbUser.email === 'admin@theemcoe.org';
          profile = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            displayName: fbUser.displayName || 'Theem Student',
            studentId: 'TF' + Math.floor(10000 + Math.random() * 90000),
            department: 'Computer Engineering',
            year: 'TE',
            phone: '+91 9876543210',
            photoURL: fbUser.photoURL || '',
            role: isDefaultAdmin ? 'admin' : 'student',
            createdAt: new Date().toISOString()
          };
          await saveUserProfile(profile);
        }
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (currentUser) {
      const p = await getUserProfile(currentUser.uid);
      if (p) setUserProfile(p);
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
    closeAuthModal();
  };

  const signUpWithEmail = async (data: {
    name: string;
    email: string;
    pass: string;
    studentId: string;
    department: string;
    year: string;
    phone: string;
    photoURL?: string;
  }) => {
    const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.pass);
    const fbUser = userCredential.user;

    // Update display name
    await updateProfile(fbUser, {
      displayName: data.name,
      photoURL: data.photoURL || ''
    });

    const isDefaultAdmin = data.email === 'admin@theemflare.com' || data.email === 'admin@theemcoe.org';

    const newProfile: UserProfile = {
      uid: fbUser.uid,
      email: data.email,
      displayName: data.name,
      studentId: data.studentId,
      department: data.department,
      year: data.year,
      phone: data.phone,
      photoURL: data.photoURL || '',
      role: isDefaultAdmin ? 'admin' : 'student',
      createdAt: new Date().toISOString()
    };

    await saveUserProfile(newProfile);
    setUserProfile(newProfile);
    closeAuthModal();
  };

  const loginWithGoogle = async () => {
    const res = await signInWithPopup(auth, googleProvider);
    const fbUser = res.user;
    let p = await getUserProfile(fbUser.uid);
    if (!p) {
      const isDefaultAdmin = fbUser.email === 'admin@theemflare.com' || fbUser.email === 'admin@theemcoe.org';
      p = {
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || 'Theem Student',
        studentId: 'TF' + Math.floor(10000 + Math.random() * 90000),
        department: 'Information Technology',
        year: 'TE',
        phone: '+91 9800000000',
        photoURL: fbUser.photoURL || '',
        role: isDefaultAdmin ? 'admin' : 'student',
        createdAt: new Date().toISOString()
      };
      await saveUserProfile(p);
    }
    setUserProfile(p);
    closeAuthModal();
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  // Demo helpers for effortless tester signin
  const quickLoginAsDemoStudent = async () => {
    const demoEmail = 'student@theemflare.com';
    const demoPass = 'Student@Theem2026';
    try {
      await signInWithEmailAndPassword(auth, demoEmail, demoPass);
    } catch (e: any) {
      if (e.code === 'auth/user-not-found' || e.code === 'auth/invalid-credential') {
        // Create account
        const cred = await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
        await updateProfile(cred.user, { displayName: 'Aarav Sharma' });
        const p: UserProfile = {
          uid: cred.user.uid,
          email: demoEmail,
          displayName: 'Aarav Sharma',
          studentId: 'TF-2024-CS-084',
          department: 'Computer Engineering',
          year: 'TE',
          phone: '+91 98234 11223',
          photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
          role: 'student',
          createdAt: new Date().toISOString()
        };
        await saveUserProfile(p);
        setUserProfile(p);
      } else {
        throw e;
      }
    }
    closeAuthModal();
  };

  const quickLoginAsAdmin = async () => {
    const adminEmail = 'admin@theemflare.com';
    const adminPass = 'Admin@Theem2026';
    try {
      await signInWithEmailAndPassword(auth, adminEmail, adminPass);
    } catch (e: any) {
      if (e.code === 'auth/user-not-found' || e.code === 'auth/invalid-credential') {
        const cred = await createUserWithEmailAndPassword(auth, adminEmail, adminPass);
        await updateProfile(cred.user, { displayName: 'Prof. Rajesh Kadam (Convener)' });
        const p: UserProfile = {
          uid: cred.user.uid,
          email: adminEmail,
          displayName: 'Prof. Rajesh Kadam (Convener)',
          studentId: 'TF-FAC-2012',
          department: 'Academic & Cultural Affairs',
          year: 'Staff',
          phone: '+91 98900 12345',
          photoURL: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
          role: 'admin',
          createdAt: new Date().toISOString()
        };
        await saveUserProfile(p);
        setUserProfile(p);
      } else {
        throw e;
      }
    }
    closeAuthModal();
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!currentUser) throw new Error('Not authenticated');
    const existing: UserProfile = userProfile || {
      uid: currentUser.uid,
      email: currentUser.email || '',
      displayName: currentUser.displayName || 'Student',
      studentId: '',
      department: 'Computer Engineering',
      year: 'TE',
      phone: '',
      role: 'student',
      createdAt: new Date().toISOString()
    };
    const updated: UserProfile = {
      ...existing,
      ...data,
      uid: currentUser.uid,
      email: currentUser.email || existing.email,
      updatedAt: new Date().toISOString()
    };
    await saveUserProfile(updated);
    setUserProfile(updated);
  };

  const isAdmin = userProfile?.role === 'admin' || currentUser?.email === 'admin@theemflare.com' || currentUser?.email === 'admin@theemcoe.org';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        isAdmin,
        loginWithEmail,
        signUpWithEmail,
        loginWithGoogle,
        logout,
        resetPassword,
        refreshProfile,
        quickLoginAsDemoStudent,
        quickLoginAsAdmin,
        openAuthModal,
        closeAuthModal,
        authModalOpen,
        authModalMode,
        updateProfileData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
