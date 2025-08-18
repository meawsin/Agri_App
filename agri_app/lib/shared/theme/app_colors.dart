// lib/shared/theme/app_colors.dart
import 'package:flutter/material.dart';

class AppColors {
  // Light Theme Colors
  static const Color primaryGreen = Color(0xFF2E7D32); // Deep green for agriculture
  static const Color primaryYellow = Color(0xFFFF9800); // Warm orange for harvest
  static const Color earthyBrown = Color(0xFF795548); // Earthy brown
  static const Color lightGrey = Color(0xFFF5F5F5); // Light background
  static const Color darkText = Color(0xFF212121); // Dark text for readability
  static const Color secondaryText = Color(0xFF757575); // Secondary text
  static const Color successGreen = Color(0xFF4CAF50); // Success color
  static const Color warningOrange = Color(0xFFFF9800); // Warning color
  static const Color errorRed = Color(0xFFF44336); // Error color
  static const Color infoBlue = Color(0xFF2196F3); // Info color
  static const Color cardBackground = Color(0xFFFFFFFF); // Card background
  static const Color dividerColor = Color(0xFFE0E0E0); // Divider color

  // Dark Theme Colors
  static const Color darkPrimaryGreen = Color(0xFF4CAF50); // Brighter green for dark mode
  static const Color darkPrimaryYellow = Color(0xFFFFB74D); // Brighter orange for dark mode
  static const Color darkBackground = Color(0xFF121212); // Dark background
  static const Color darkSurface = Color(0xFF1E1E1E); // Dark surface
  static const Color darkCardBackground = Color(0xFF2D2D2D); // Dark card background
  static const Color darkModeText = Color(0xFFE0E0E0); // Light text for dark mode
  static const Color darkSecondaryText = Color(0xFFB0B0B0); // Secondary text for dark mode
  static const Color darkDividerColor = Color(0xFF424242); // Dark divider color

  // Status Colors (same for both themes)
  static const Color onlineGreen = Color(0xFF4CAF50); // Online/connected status
  static const Color offlineRed = Color(0xFFF44336); // Offline/disconnected status
  static const Color pendingYellow = Color(0xFFFFC107); // Pending status
  static const Color processingBlue = Color(0xFF2196F3); // Processing status
}