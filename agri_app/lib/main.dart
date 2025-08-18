// lib/main.dart
import 'package:flutter/material.dart';
import 'package:agri_app/features/auth/screens/auth_check_screen.dart'; 
import 'package:agri_app/shared/theme/app_theme.dart';
import 'package:agri_app/shared/services/notification_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  await NotificationService().initialize();
  
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AgriLink',
      theme: AppTheme.lightTheme, // Directly use the light theme
      debugShowCheckedModeBanner: false,
      home: const AuthCheckScreen(), 
    );
  }
}