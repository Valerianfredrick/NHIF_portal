import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/embedding_service.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({Key? key}) : super(key: key);

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _emailController = TextEditingController();
  final _nameController = TextEditingController();
  final _nhifController = TextEditingController();
  final _authService = BiometricAuthService();
  final _embeddingService = FaceEmbeddingService();

  List<double>? _capturedFaceVector;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _embeddingService.loadModel();
  }

  void _captureFaceID() {
    // Simulates live camera capture and face vector generation
    setState(() {
      _capturedFaceVector = List.generate(128, (i) => (i % 2 == 0 ? 0.08 : -0.05));
    });

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('128D Biometric Face ID Captured Successfully!')),
    );
  }

  Future<void> _handleRegister() async {
    if (_capturedFaceVector == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please scan and capture your Face ID first.')),
      );
      return;
    }

    setState(() => _isLoading = true);
    try {
      await _authService.registerMemberWithFaceID(
        email: _emailController.text.trim(),
        fullName: _nameController.text.trim(),
        nhifNumber: _nhifController.text.trim(),
        faceVector: _capturedFaceVector!,
      );

      Navigator.pushReplacementNamed(context, '/dashboard');
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Registration Failed: $e')),
      );
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF09131A),
      appBar: AppBar(
        title: const Text('NHIF Member Registration'),
        backgroundColor: const Color(0xFF0F1D27),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'Passwordless Face ID Enrollment',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.white),
            ),
            const SizedBox(height: 8),
            const Text(
              'Your face vector replaces traditional passwords for login.',
              style: TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 24),
            TextField(
              controller: _nameController,
              decoration: const InputDecoration(
                labelText: 'Full Official Name',
                filled: true,
                fillColor: Color(0xFF0F1D27),
                border: OutlineInputBorder(),
              ),
              style: const TextStyle(color: Colors.white),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _emailController,
              decoration: const InputDecoration(
                labelText: 'Email Address',
                filled: true,
                fillColor: Color(0xFF0F1D27),
                border: OutlineInputBorder(),
              ),
              style: const TextStyle(color: Colors.white),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _nhifController,
              decoration: const InputDecoration(
                labelText: 'NHIF Member Number',
                filled: true,
                fillColor: Color(0xFF0F1D27),
                border: OutlineInputBorder(),
              ),
              style: const TextStyle(color: Colors.white),
            ),
            const SizedBox(height: 24),

            // Camera Scanner Box
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: const Color(0xFF0F1D27),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFF10B981).withValues(alpha: 0.3)),
              ),
              child: Column(
                children: [
                  const Icon(Icons.face_retouching_natural, size: 64, color: Color(0xFF10B981)),
                  const SizedBox(height: 12),
                  ElevatedButton.icon(
                    onPressed: _captureFaceID,
                    icon: const Icon(Icons.camera_alt),
                    label: Text(_capturedFaceVector != null ? 'Re-Scan Face ID' : 'Capture Face ID'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF10B981),
                    ),
                  ),
                  if (_capturedFaceVector != null) ...[
                    const SizedBox(height: 8),
                    const Text('✓ 128D Face Vector Encoded', style: TextStyle(color: Color(0xFF34D399))),
                  ]
                ],
              ),
            ),
            const SizedBox(height: 28),

            ElevatedButton(
              onPressed: _isLoading ? null : _handleRegister,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: _isLoading 
                ? const CircularProgressIndicator(color: Colors.white)
                : const Text('Complete Registration', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );
  }
}
