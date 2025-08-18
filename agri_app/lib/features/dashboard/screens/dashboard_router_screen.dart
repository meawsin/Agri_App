// lib/features/dashboard/screens/dashboard_router_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/shared/utils/session_manager.dart';
import 'package:agri_app/features/farmer_dashboard/screens/farmer_home_screen.dart';
import 'package:agri_app/features/agent_dashboard/screens/agent_home_screen.dart';
import 'package:agri_app/features/retailer_dashboard/screens/retailer_home_screen.dart';

import 'package:agri_app/features/auth/screens/login_screen.dart';

class DashboardRouterScreen extends StatefulWidget {
  const DashboardRouterScreen({super.key});

  @override
  State<DashboardRouterScreen> createState() => _DashboardRouterScreenState();
}

class _DashboardRouterScreenState extends State<DashboardRouterScreen> {
  final sessionManager = SessionManager();

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<String?>(
      future: sessionManager.getUserType(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Scaffold(body: Center(child: CircularProgressIndicator()));
        }

        if (snapshot.hasData) {
          final userType = snapshot.data;
          switch (userType) {
            case 'Farmer':
              return const FarmerHomeScreen();
            case 'Farmer Agent':
              return const AgentHomeScreen();
            case 'Retailer':
              return const RetailerHomeScreen();
                  // Admin users should use the separate web application
      case 'Admin':
        return Scaffold(
          body: Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Icon(Icons.computer, size: 64, color: Colors.grey),
                const SizedBox(height: 16),
                const Text(
                  'Admin Dashboard',
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Please use the web application for admin functions',
                  style: TextStyle(fontSize: 16, color: Colors.grey),
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: () {
                    // You can add a URL launcher here to open the web app
                  },
                  child: const Text('Open Admin Web App'),
                ),
              ],
            ),
          ),
        );
            default:
              // If user type is unknown, log them out
              return const LoginScreen();
          }
        }

        // If no data, direct to login
        return const LoginScreen();
      },
    );
  }
}