// lib/features/retailer_dashboard/screens/retailer_home_screen.dart
import 'package:flutter/material.dart';

class RetailerHomeScreen extends StatelessWidget {
  const RetailerHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Retailer Dashboard')),
      body: const Center(child: Text('Welcome, Retailer!')),
    );
  }
}