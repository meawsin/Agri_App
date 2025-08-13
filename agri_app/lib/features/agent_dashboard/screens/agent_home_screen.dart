// lib/features/agent_dashboard/screens/agent_home_screen.dart
import 'package:flutter/material.dart';

class AgentHomeScreen extends StatelessWidget {
  const AgentHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Agent Dashboard')),
      body: const Center(child: Text('Welcome, Farmer Agent!')),
    );
  }
}