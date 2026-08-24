/**
 * NHIF Face ID - Firebase Cloud Functions
 * verifyFaceLogin: Server-side cosine similarity check for biometric login.
 * Compares a 128D candidate face vector against the stored face vector in
 * Firestore. If similarity >= threshold, issues a Firebase custom auth token.
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

const db = admin.firestore();
const SIMILARITY_THRESHOLD = 0.75; // 75% cosine similarity required

/**
 * Computes cosine similarity between two numeric vectors.
 * Returns a value between -1 and 1 (1 = identical).
 */
function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Callable Cloud Function: verifyFaceLogin
 *
 * Request:
 *   data.email           {string} Member email
 *   data.candidateVector {number[]} 128-element face embedding from device
 *
 * Response (success):
 *   { success: true, token: <customToken>, uid: <uid>, email: <email> }
 *
 * Response (failure):
 *   { success: false, message: <reason> }
 */
exports.verifyFaceLogin = functions.https.onCall(async (data, context) => {
  const { email, candidateVector } = data;

  // --- Validate input ---
  if (!email || typeof email !== 'string') {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'A valid member email is required.'
    );
  }

  if (
    !Array.isArray(candidateVector) ||
    candidateVector.length !== 128 ||
    !candidateVector.every((v) => typeof v === 'number')
  ) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'candidateVector must be a 128-element numeric array.'
    );
  }

  // --- Lookup member by email ---
  const snapshot = await db
    .collection('members')
    .where('email', '==', email.toLowerCase().trim())
    .limit(1)
    .get();

  if (snapshot.empty) {
    return {
      success: false,
      message: 'No NHIF member found with that email. Please register first.',
    };
  }

  const memberDoc = snapshot.docs[0];
  const memberData = memberDoc.data();
  const storedVector = memberData.faceVector;

  if (!storedVector || !Array.isArray(storedVector)) {
    return {
      success: false,
      message: 'No face ID vector found for this account. Please re-register.',
    };
  }

  // --- Compute cosine similarity ---
  const similarity = cosineSimilarity(candidateVector, storedVector);

  functions.logger.info(`Face ID match for ${email}: similarity=${similarity.toFixed(4)}`);

  if (similarity < SIMILARITY_THRESHOLD) {
    return {
      success: false,
      message: `Face ID mismatch (similarity: ${(similarity * 100).toFixed(1)}%). Please try again with better lighting.`,
    };
  }

  // --- Issue custom auth token ---
  const uid = memberDoc.id;
  const customToken = await admin.auth().createCustomToken(uid, {
    nhifNumber: memberData.nhifNumber,
    fullName: memberData.fullName,
    faceVerified: true,
    similarity: similarity.toFixed(4),
  });

  return {
    success: true,
    token: customToken,
    uid,
    email: memberData.email,
  };
});
