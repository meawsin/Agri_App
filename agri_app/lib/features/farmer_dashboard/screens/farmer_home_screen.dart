// lib/features/farmer_dashboard/screens/farmer_home_screen.dart
import 'package:flutter/material.dart';

class FarmerHomeScreen extends StatelessWidget {
  const FarmerHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Farmer Dashboard')),
      body: const Center(child: Text('Welcome, Farmer!')),
    );
  }
}