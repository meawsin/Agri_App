// lib/shared/services/notification_service.dart
import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  Future<void> initialize() async {
    // Initialize notification service
    // This will be enhanced when we add proper notification packages
  }

  // Show notification for new message
  Future<void> showMessageNotification({
    required String title,
    required String body,
    String? payload,
  }) async {
    // TODO: Implement actual notifications
    print('Message Notification: $title - $body');
  }

  // Show notification for crop sale
  Future<void> showCropSaleNotification({
    required String cropName,
    required String quantity,
    required String amount,
    String? payload,
  }) async {
    // TODO: Implement actual notifications
    print('Crop Sale Notification: $cropName ($quantity) sold for ৳$amount');
  }

  // Show notification for money added to account
  Future<void> showMoneyAddedNotification({
    required String amount,
    required String reason,
    String? payload,
  }) async {
    // TODO: Implement actual notifications
    print('Money Added Notification: ৳$amount added for $reason');
  }

  // Show notification for order received
  Future<void> showOrderReceivedNotification({
    required String cropName,
    required String quantity,
    String? payload,
  }) async {
    // TODO: Implement actual notifications
    print('Order Received Notification: $cropName ($quantity)');
  }

  // Show notification for payment update
  Future<void> showPaymentUpdateNotification({
    required String status,
    required String amount,
    String? payload,
  }) async {
    // TODO: Implement actual notifications
    print('Payment Update Notification: ৳$amount is now $status');
  }

  // Show notification for delivery schedule
  Future<void> showDeliveryNotification({
    required String cropName,
    required String date,
    String? payload,
  }) async {
    // TODO: Implement actual notifications
    print('Delivery Notification: $cropName scheduled for $date');
  }

  // Show notification for quality feedback
  Future<void> showQualityFeedbackNotification({
    required String cropName,
    required String rating,
    String? payload,
  }) async {
    // TODO: Implement actual notifications
    print('Quality Feedback Notification: $cropName received $rating rating');
  }

  // Show in-app notification using SnackBar
  void showInAppNotification(BuildContext context, {
    required String title,
    required String message,
    Color backgroundColor = AppColors.primaryGreen,
    Duration duration = const Duration(seconds: 4),
  }) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              style: const TextStyle(
                fontWeight: FontWeight.w600,
                fontSize: 16,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              message,
              style: const TextStyle(fontSize: 14),
            ),
          ],
        ),
        backgroundColor: backgroundColor,
        duration: duration,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        margin: const EdgeInsets.all(16),
      ),
    );
  }

  // Show success notification
  void showSuccessNotification(BuildContext context, String message) {
    showInAppNotification(
      context,
      title: '✅ Success',
      message: message,
      backgroundColor: AppColors.successGreen,
    );
  }

  // Show error notification
  void showErrorNotification(BuildContext context, String message) {
    showInAppNotification(
      context,
      title: '❌ Error',
      message: message,
      backgroundColor: AppColors.errorRed,
    );
  }

  // Show warning notification
  void showWarningNotification(BuildContext context, String message) {
    showInAppNotification(
      context,
      title: '⚠️ Warning',
      message: message,
      backgroundColor: AppColors.warningOrange,
    );
  }

  // Show info notification
  void showInfoNotification(BuildContext context, String message) {
    showInAppNotification(
      context,
      title: 'ℹ️ Info',
      message: message,
      backgroundColor: AppColors.infoBlue,
    );
  }
}
