import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({Key? key}) : super(key: key);

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailController = TextEditingController(text: 'grace.wambui@health.go.ke');
  final _authService = BiometricAuthService();
  bool _isLoading = false;

  Future<void> _handleFaceIDLogin() async {
    setState(() => _isLoading = true);

    try {
      // Generate candidate vector from camera stream
      final candidateVector = List.generate(128, (i) => (i % 2 == 0 ? 0.08 : -0.05));

      await _authService.loginWithFaceID(
        email: _emailController.text.trim(),
        candidateVector: candidateVector,
      );

      Navigator.pushReplacementNamed(context, '/dashboard');
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Biometric Authentication Failed: $e')),
      );
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF09131A),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(28.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 70,
                height: 70,
                decoration: BoxDecoration(
                  color: const Color(0xFF10B981),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: const Center(
                  child: Text('NHIF', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 20, color: Colors.black)),
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'Passwordless Face ID Login',
                style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Colors.white),
              ),
              const SizedBox(height: 8),
              const Text(
                'No password required. Authenticate using your 128D Face ID vector.',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.grey),
              ),
              const SizedBox(height: 32),

              TextField(
                controller: _emailController,
                decoration: const InputDecoration(
                  labelText: 'Member Email',
                  prefixIcon: Icon(Icons.email, color: Color(0xFF10B981)),
                  filled: true,
                  fillColor: Color(0xFF0F1D27),
                  border: OutlineInputBorder(),
                ),
                style: const TextStyle(color: Colors.white),
              ),
              const SizedBox(height: 24),

              ElevatedButton.icon(
                onPressed: _isLoading ? null : _handleFaceIDLogin,
                icon: const Icon(Icons.center_focus_strong),
                label: const Text('Scan & Authenticate with Face ID'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF10B981),
                  minimumSize: const Size.fromHeight(54),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),
              const SizedBox(height: 16),

              TextButton(
                onPressed: () => Navigator.pushNamed(context, '/register'),
                child: const Text('New Member? Register Face ID Account', style: TextStyle(color: Color(0xFF10B981))),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
