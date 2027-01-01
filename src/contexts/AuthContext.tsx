import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { agentCodeToAuthEmail, auth, googleProvider, testConnection } from '../lib/firebase';
import { BLUEPRINT_LIMITS, checkIsAdminUser } from '../services/partnerService';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string;
  signInWithGoogle: () => Promise<void>;
  signInWithCodeAndPassword: (referralCode: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const admin = await checkIsAdminUser(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified
        );
        setUser(currentUser);
        setIsAdmin(admin);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in window was closed before finishing. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the sign-in popup. Please allow popups for this site.');
      } else {
        setAuthError('Could not sign in with Google. Please try again.');
      }
    }
  };

  const signInWithCodeAndPassword = async (referralCode: string, password: string) => {
    setAuthError('');
    const cleanedCode = referralCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (
      cleanedCode.length < BLUEPRINT_LIMITS.codeMin ||
      cleanedCode.length > BLUEPRINT_LIMITS.codeMax ||
      !BLUEPRINT_LIMITS.codePattern.test(cleanedCode)
    ) {
      setAuthError('Please enter a valid 6–16 character Referral Code (e.g. VDHYD00002).');
      return;
    }
    if (!password || password.length < 6) {
      setAuthError('Please enter your password (at least 6 characters).');
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, agentCodeToAuthEmail(cleanedCode), password);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('Invalid Referral Code or Password. Please check your credentials.');
      } else if (code === 'auth/too-many-requests') {
        setAuthError('Too many failed sign-in attempts. Please wait a few minutes and try again.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Referral Code & Password sign-in is not enabled yet. Enable Email/Password in Firebase Console → Authentication → Sign-in method.'
        );
      } else {
        setAuthError('Could not sign in right now. Please try again.');
      }
    }
  };

  const signOutUser = async () => {
    setAuthError('');
    try {
      await signOut(auth);
    } catch {
      setAuthError('Could not sign out right now.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        authError,
        signInWithGoogle,
        signInWithCodeAndPassword,
        signOutUser,
        clearAuthError: () => setAuthError(''),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
