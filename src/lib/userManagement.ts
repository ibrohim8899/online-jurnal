import { deleteApp, getApp, initializeApp } from 'firebase/app';
import { createUserWithEmailAndPassword, getAuth } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { UserRole } from '../types/roles';

export async function createUserWithRoleClient(
  email: string,
  password: string,
  role: UserRole,
  firstName?: string,
  lastName?: string,
): Promise<string> {
  const mainApp = getApp();
  const secondaryApp = initializeApp(mainApp.options, `secondary-${Date.now()}`);
  const secondaryAuth = getAuth(secondaryApp);

  const credential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
  const uid = credential.user.uid;

  const userDoc: any = {
    email,
    role,
    isActive: true,
    createdAt: serverTimestamp(),
  };

  if (firstName) userDoc.firstName = firstName;
  if (lastName) userDoc.lastName = lastName;
  if (firstName && lastName) {
    userDoc.fullName = `${firstName} ${lastName}`;
  }

  await setDoc(doc(db, 'users', uid), userDoc);

  await deleteApp(secondaryApp);

  return uid;
}
