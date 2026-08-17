import 'package:flutter/material.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF09131A),
      appBar: AppBar(
        title: const Text('NHIF Member Portal'),
        backgroundColor: const Color(0xFF0F1D27),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => Navigator.pushReplacementNamed(context, '/login'),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Digital SHA NHIF Card
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF064E3B), Color(0xFF042F2E), Color(0xFF0F172A)],
                ),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFF10B981)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Flexible(
                        child: Text(
                          'KENYA SHA / NHIF',
                          style: TextStyle(color: Color(0xFFA7F3D0), fontWeight: FontWeight.bold, letterSpacing: 1),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: const Color(0xFF10B981).withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: const Text('Face ID Verified', style: TextStyle(color: Color(0xFF34D399), fontSize: 12)),
                      )
                    ],
                  ),
                  const SizedBox(height: 20),
                  const Text('Grace Wambui Mwangi', style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold)),
                  const Text('NHIF-7829-4102', style: TextStyle(color: Colors.grey, fontFamily: 'monospace')),
                  const Divider(color: Colors.white24, height: 32),
                  const Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Flexible(
                        child: Text(
                          'Cover Status: Active',
                          style: TextStyle(color: Color(0xFF34D399)),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      SizedBox(width: 8),
                      Flexible(
                        child: Text(
                          '128D Biometric Template',
                          style: TextStyle(color: Colors.grey, fontSize: 12),
                          overflow: TextOverflow.ellipsis,
                          textAlign: TextAlign.end,
                        ),
                      ),
                    ],
                  )
                ],
              ),
            ),
            const SizedBox(height: 24),

            const Text('Covered Dependents', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),

            Card(
              color: const Color(0xFF0F1D27),
              child: ListTile(
                leading: const Icon(Icons.family_restroom, color: Color(0xFF10B981)),
                title: const Text('Ethan Mwangi (Son)', style: TextStyle(color: Colors.white)),
                subtitle: const Text('NHIF-7829-4102-A', style: TextStyle(color: Colors.grey)),
                trailing: const Text('Covered', style: TextStyle(color: Color(0xFF34D399))),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
