const functions = require('firebase-functions');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * Callable function: createUserWithRole
 * Faqat super admin (users/{uid}.role === 'super_admin') chaqira oladi.
 * Auth ichida yangi foydalanuvchi yaratadi va Firestore'da users/{uid} hujjatini yozadi.
 */

/**
 * @typedef {('super_admin'|'admin'|'teacher')} UserRole
 */

exports.createUserWithRole = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      "Foydalanuvchi autentifikatsiyadan o'tmagan",
    );
  }

  const requesterUid = context.auth.uid;
  const db = admin.firestore();

  // So'rov yuborayotgan foydalanuvchi super admin ekanligini tekshirish
  const requesterSnap = await db.collection('users').doc(requesterUid).get();
  const requesterData = requesterSnap.data() || {};

  if (!requesterData.role || requesterData.role !== 'super_admin') {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Faqat super admin yangi foydalanuvchi yarata oladi',
    );
  }

  const email = (data.email || '').trim();
  const password = data.password || '';
  const role = data.role;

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

    await db
      .collection('users')
      .doc(uid)
      .set({
        email,
        role,
        isActive: true,
        createdBy: requesterUid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

    return { success: true, uid };
  } catch (err) {
    console.error('createUserWithRole error', err);
    throw new functions.https.HttpsError(
      'internal',
      err && err.message ? err.message : 'Foydalanuvchi yaratishda xatolik yuz berdi',
    );
  }
});
