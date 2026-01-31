import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

type UserRole = 'super_admin' | 'admin' | 'teacher';

export const createUserWithRole = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Foydalanuvchi autentifikatsiyadan o\'tmagan');
  }

  const requesterUid = context.auth.uid;
  const db = admin.firestore();

  // So'rov yuborayotgan foydalanuvchi super admin ekanligini tekshirish
  const requesterSnap = await db.collection('users').doc(requesterUid).get();
  const requesterData = requesterSnap.data() as { role?: UserRole } | undefined;

  if (!requesterData || requesterData.role !== 'super_admin') {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Faqat super admin yangi foydalanuvchi yarata oladi',
    );
  }

  const email = (data.email as string | undefined)?.trim();
  const password = data.password as string | undefined;
  const role = data.role as UserRole | undefined;

  if (!email || !password || !role) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Email, parol va rol majburiy maydonlar',
    );
  }

  try {
    const userRecord = await admin.auth().createUser({
      email,
      password,
      emailVerified: false,
      disabled: false,
    });

    const uid = userRecord.uid;

    await db.collection('users').doc(uid).set({
      email,
      role,
      isActive: true,
      createdBy: requesterUid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true, uid };
  } catch (err: any) {
    console.error('createUserWithRole error', err);
    throw new functions.https.HttpsError(
      'internal',
      err?.message || 'Foydalanuvchi yaratishda xatolik yuz berdi',
    );
  }
});
