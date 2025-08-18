// lib/features/profile/screens/profile_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/api/api_service.dart';
import 'package:agri_app/shared/utils/session_manager.dart';
import 'package:agri_app/features/profile/widgets/edit_profile_dialog.dart';
import 'package:agri_app/features/profile/widgets/edit_payment_dialog.dart';
import 'package:agri_app/features/profile/widgets/change_password_dialog.dart';
import 'package:agri_app/shared/theme/app_colors.dart';
import 'package:agri_app/features/auth/screens/login_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final ApiService _apiService = ApiService();
  final SessionManager _sessionManager = SessionManager();
  Map<String, dynamic>? _userData;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadUserProfile();
  }

  Future<void> _loadUserProfile() async {
    if (!mounted) return;
    setState(() { _isLoading = true; });
    try {
      final token = await _sessionManager.getToken();
      if (token == null) throw Exception('Not logged in');
      final userData = await _apiService.getUserProfile(token);
      if (mounted) {
        setState(() {
          _userData = userData;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() { _isLoading = false; });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading profile: ${e.toString()}'))
        );
      }
    }
  }

  Future<void> _updateProfileData(Map<String, dynamic> updateData) async {
    setState(() { _isLoading = true; });
    try {
      final token = await _sessionManager.getToken();
      if (token == null) throw Exception('Not logged in');

      final Map<String, dynamic> fullData = Map<String, dynamic>.from(_userData!);
      updateData.forEach((key, value) {
        fullData[key] = value;
      });

      await _apiService.updateUserProfile(token, fullData);
      await _loadUserProfile();

    } catch (e) {
       if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Update failed: ${e.toString()}'))
        );
        setState(() { _isLoading = false; });
       }
    }
  }

  void _showEditDialog(String fieldKey, String title, String initialValue) async {
    final newValue = await showDialog<String>(
      context: context,
      builder: (context) => EditProfileDialog(title: title, initialValue: initialValue),
    );

    if (newValue != null && newValue.isNotEmpty && newValue != initialValue) {
      final updateData = {fieldKey: newValue};
      _updateProfileData(updateData);
    }
  }

  void _showEditPaymentDialog() async {
    // Safely handle the initial value, ensuring it's always a Map
    final initialData = _userData!['paymentMethod'];
    final Map<String, dynamic> initialPaymentMethod = 
        initialData is Map<String, dynamic> ? initialData : {};

    final newPaymentData = await showDialog<Map<String, dynamic>>(
      context: context,
      builder: (context) => EditPaymentDialog(
        initialPaymentMethod: initialPaymentMethod,
      ),
    );

    if (newPaymentData != null) {
      final updateData = {'paymentMethod': newPaymentData};
      _updateProfileData(updateData);
    }
  }

  void _showChangePasswordDialog() async {
    final passwordData = await showDialog<Map<String, dynamic>>(
      context: context,
      builder: (context) => const ChangePasswordDialog(),
    );

    if (passwordData != null) {
      await _changePassword(passwordData);
    }
  }

  Future<void> _changePassword(Map<String, dynamic> passwordData) async {
    setState(() { _isLoading = true; });
    try {
      final token = await _sessionManager.getToken();
      if (token == null) throw Exception('Not logged in');

      await _apiService.changePassword(
        token: token,
        oldPassword: passwordData['oldPassword'],
        newPassword: passwordData['newPassword'],
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Password changed successfully!'))
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to change password: ${e.toString()}'))
        );
      }
    } finally {
      if (mounted) {
        setState(() { _isLoading = false; });
      }
    }
  }

  int _calculateProfileCompleteness() {
    if (_userData == null) return 0;
    int score = 0;
    if (_userData!['name'] != null && _userData!['name'].isNotEmpty) score += 25;
    if (_userData!['location'] != null && _userData!['location'].isNotEmpty) score += 25;
    
    final paymentMethod = _userData!['paymentMethod'];
    if (paymentMethod is Map && paymentMethod['method'] != null && paymentMethod['method'].isNotEmpty) {
        score += 25;
    }
    
    if (_userData!['nidStatus'] == 'Verified') score += 25;
    return score;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Profile & Settings')),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _userData == null
              ? const Center(child: Text('Could not load profile.'))
              : RefreshIndicator(
                  onRefresh: _loadUserProfile,
                  child: ListView(
                    padding: const EdgeInsets.all(16.0),
                    children: [
                      _buildProfileHeader(),
                      const SizedBox(height: 24),
                      _buildSectionTitle('My Profile'),
                      _buildProfileTile(Icons.person, 'Name', _userData!['name'], 'name'),
                      _buildProfileTile(Icons.phone, 'Mobile Number', _userData!['userId'], null),
                      _buildProfileTile(Icons.location_on, 'Location', _userData!['location'] ?? 'Not set', 'location'),
                      _buildProfileTile(Icons.payment, 'Payment', _formatPaymentMethod(), 'paymentMethod'),
                      _buildProfileTile(Icons.verified_user, 'NID Status', _userData!['nidStatus'], null),
                      const SizedBox(height: 24),
                      _buildSectionTitle('Settings'),
                      _buildSettingsTile(Icons.color_lens, 'Theme', 'Light', isTheme: true),
                      _buildSettingsTile(Icons.language, 'Language', 'English'),
                      _buildSettingsTile(Icons.lock, 'Change Password', '', isPassword: true),
                      const SizedBox(height: 24),
                      _buildLogoutButton(),
                    ],
                  ),
                ),
    );
  }
  
  String _formatPaymentMethod() {
    final paymentMethod = _userData!['paymentMethod'];
    if (paymentMethod is Map && paymentMethod['method'] != null && paymentMethod['method'].isNotEmpty) {
      return "${paymentMethod['method']} (${paymentMethod['details'] ?? '...'})";
    }
    return 'Not set';
  }

  Widget _buildProfileTile(IconData icon, String title, String subtitle, String? fieldKey) {
    bool isEditable = fieldKey != null;
    return Card(
      child: ListTile(
        leading: Icon(icon),
        title: Text(title),
        subtitle: Text(subtitle),
        trailing: isEditable ? const Icon(Icons.edit, size: 16) : null,
        onTap: isEditable
            ? () {
                if (fieldKey == 'paymentMethod') {
                  _showEditPaymentDialog();
                } else if (fieldKey == 'password') {
                  _showChangePasswordDialog();
                } else {
                  _showEditDialog(fieldKey, title, subtitle == 'Not set' ? '' : subtitle);
                }
              }
            : null,
      ),
    );
  }
  
  Widget _buildProfileHeader() {
    final completeness = _calculateProfileCompleteness();
    return Column(
      children: [
        const CircleAvatar(
          radius: 50,
          child: Icon(Icons.person, size: 50),
        ),
        const SizedBox(height: 16),
        Text(_userData!['name'], style: Theme.of(context).textTheme.headlineSmall),
        Text(_userData!['userType']),
        const SizedBox(height: 16),
        Text('Profile Completeness: $completeness%'),
        LinearProgressIndicator(
          value: completeness / 100,
          backgroundColor: Colors.grey[300],
        ),
      ],
    );
  }

  Widget _buildSectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Text(title, style: Theme.of(context).textTheme.titleLarge),
    );
  }

  Widget _buildSettingsTile(IconData icon, String title, String value, {bool isPassword = false, bool isTheme = false}) {
    return Card(
      child: ListTile(
        leading: Icon(icon),
        title: Text(title),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (!isPassword) Text(value),
            const Icon(Icons.chevron_right),
          ],
        ),
        onTap: isPassword 
            ? _showChangePasswordDialog 
            : isTheme 
                ? _showThemeDialog 
                : () {},
      ),
    );
  }

  void _showThemeDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Choose Theme'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.light_mode),
              title: const Text('Light Theme'),
              onTap: () {
                // TODO: Implement theme switching
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Theme switching coming soon!')),
                );
              },
            ),
            ListTile(
              leading: const Icon(Icons.dark_mode),
              title: const Text('Dark Theme'),
              onTap: () {
                // TODO: Implement theme switching
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Theme switching coming soon!')),
                );
              },
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
        ],
      ),
    );
  }

  Widget _buildLogoutButton() {
    return Card(
      color: AppColors.errorRed.withOpacity(0.1),
      child: ListTile(
        leading: Icon(Icons.logout, color: AppColors.errorRed),
        title: Text(
          'Logout',
          style: TextStyle(
            color: AppColors.errorRed,
            fontWeight: FontWeight.w600,
          ),
        ),
        trailing: const Icon(Icons.chevron_right),
        onTap: () => _showLogoutDialog(),
      ),
    );
  }

  void _showLogoutDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Logout'),
        content: const Text('Are you sure you want to logout?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () async {
              Navigator.of(context).pop();
              await _sessionManager.clearToken();
              if (mounted) {
                Navigator.of(context).pushAndRemoveUntil(
                  MaterialPageRoute(builder: (context) => const LoginScreen()),
                  (Route<dynamic> route) => false,
                );
              }
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.errorRed,
              foregroundColor: Colors.white,
            ),
            child: const Text('Logout'),
          ),
        ],
      ),
    );
  }
}
