// lib/features/auth/screens/auth_check_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/features/auth/screens/login_screen.dart';
import 'package:agri_app/features/dashboard/screens/dashboard_router_screen.dart';
import 'package:agri_app/shared/utils/session_manager.dart';

class AuthCheckScreen extends StatefulWidget {
  const AuthCheckScreen({super.key});

  @override
  State<AuthCheckScreen> createState() => _AuthCheckScreenState();
}

class _AuthCheckScreenState extends State<AuthCheckScreen> {
  @override
  void initState() {
    super.initState();
    _checkAuthStatus();
  }

  void _checkAuthStatus() async {
    final sessionManager = SessionManager();
    final token = await sessionManager.getToken();

    // A short delay to show a splash screen feel
    await Future.delayed(const Duration(seconds: 1));

    if (mounted) {
      if (token != null) {
        // User is logged in
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (context) => const DashboardRouterScreen()),
        );
      } else {
        // User is not logged in
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (context) => const LoginScreen()),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    // Show a loading spinner while we check for the token
    return const Scaffold(
      body: Center(
        child: CircularProgressIndicator(),
      ),
    );
  }
}