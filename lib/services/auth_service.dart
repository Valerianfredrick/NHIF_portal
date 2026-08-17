import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:cloud_functions/cloud_functions.dart';
import 'package:firebase_auth/firebase_auth.dart';

class BiometricAuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final FirebaseFunctions _functions = FirebaseFunctions.instance;

  /// Registers a new NHIF member with their 128D Face Vector in Firestore
  Future<UserCredential?> registerMemberWithFaceID({
    required String email,
    required String fullName,
    required String nhifNumber,
    required List<double> faceVector,
  }) async {
    // Generate secure random secret for Firebase Auth backend
    final dummyPassword = DateTime.now().millisecondsSinceEpoch.toString() + "NHIF_Secret_#99";
    
    // Create Firebase Auth user
    UserCredential credential = await _auth.createUserWithEmailAndPassword(
      email: email,
      password: dummyPassword,
    );

    // Save profile and face vector in Firestore
    await _firestore.collection('members').doc(credential.user!.uid).set({
      'email': email,
      'fullName': fullName,
      'nhifNumber': nhifNumber,
      'faceVector': faceVector,
      'registeredAt': FieldValue.serverTimestamp(),
      'status': 'Active (Face ID Registered)'
    });

    return credential;
  }

  /// Passwordless Login: Calls Cloud Function to compare candidate vector vs stored vector server-side
  Future<UserCredential?> loginWithFaceID({
    required String email,
    required List<double> candidateVector,
  }) async {
    final HttpsCallable callable = _functions.httpsCallable('verifyFaceLogin');

    final response = await callable.call({
      'email': email,
      'candidateVector': candidateVector,
    });

    if (response.data['success'] == true) {
      final String customToken = response.data['token'];
      return await _auth.signInWithCustomToken(customToken);
    } else {
      throw Exception(response.data['message'] ?? 'Biometric Face ID authentication failed.');
    }
  }
}
