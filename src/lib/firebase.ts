import { getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signOut,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function agentCodeToAuthEmail(referralCode: string): string {
  return `${referralCode.trim().toLowerCase()}@agent.vishwadarshini.in`;
}

export async function createAgentAuthUserWithPassword(
  referralCode: string,
  password: string
): Promise<{ uid: string; rollback: () => Promise<void> }> {
  const secondaryApp =
    getApps().find((existingApp) => existingApp.name === 'agentCreator') ??
    initializeApp(firebaseConfig, 'agentCreator');
  const secondaryAuth = getAuth(secondaryApp);
  const authEmail = agentCodeToAuthEmail(referralCode);

  try {
    const cred = await createUserWithEmailAndPassword(secondaryAuth, authEmail, password);
    const createdUser = cred.user;
    const uid = createdUser.uid;
    return {
      uid,
      rollback: async () => {
        try {
          await createdUser.delete();
        } catch {
          // Best-effort cleanup
        } finally {
          try {
            await signOut(secondaryAuth);
          } catch {
            // Ignore secondary signOut failure
          }
        }
      },
    };
  } catch (error) {
    const code = (error as { code?: string })?.code ?? '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      throw new Error(
        'Email/Password sign-in is not enabled yet in Firebase Console. Enable Authentication → Sign-in method → Email/Password first.'
      );
    }
    if (code === 'auth/email-already-in-use') {
      throw new Error(
        `A login account already exists for referral code ${referralCode.toUpperCase()}. Please use a different referral code.`
      );
    }
    if (code === 'auth/weak-password') {
      throw new Error('Password is too weak. Please enter at least 6 characters.');
    }
    throw new Error('Could not create login credentials for this agent. Please try again.');
  }
}

export async function finalizeSecondaryAuthSignOut(): Promise<void> {
  const secondaryApp = getApps().find((existingApp) => existingApp.name === 'agentCreator');
  if (!secondaryApp) return;
  try {
    await signOut(getAuth(secondaryApp));
  } catch {
    // Ignore secondary signOut failure
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
