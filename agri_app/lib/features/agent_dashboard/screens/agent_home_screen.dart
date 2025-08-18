// lib/features/agent_dashboard/screens/agent_home_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/api/api_service.dart';
import 'package:agri_app/shared/utils/session_manager.dart';
import 'package:agri_app/features/auth/screens/login_screen.dart';
import 'package:agri_app/features/wallet/screens/wallet_screen.dart';
import 'package:agri_app/features/agent_dashboard/screens/managed_farmer_screen.dart';
import 'package:agri_app/features/agent_dashboard/widgets/add_farmer_screen.dart';
import 'package:agri_app/features/profile/screens/profile_screen.dart';

class AgentHomeScreen extends StatefulWidget {
  const AgentHomeScreen({super.key});

  @override
  State<AgentHomeScreen> createState() => _AgentHomeScreenState();
}

class _AgentHomeScreenState extends State<AgentHomeScreen> {
  final ApiService _apiService = ApiService();
  final SessionManager _sessionManager = SessionManager();
  Future<List<dynamic>>? _farmersFuture;

  @override
  void initState() {
    super.initState();
    _loadFarmers();
  }

  void _loadFarmers() async {
    final token = await _sessionManager.getToken();
    if (token != null) {
      setState(() {
        _farmersFuture = _apiService.getMyFarmers(token);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Farmers'),
        actions: [
          IconButton(
            icon: const Icon(Icons.person_outline),
            tooltip: 'My Profile',
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (context) => const ProfileScreen()),
              );
            },
          ),
          IconButton(
            icon: const Icon(Icons.account_balance_wallet_outlined),
            tooltip: 'My Wallet',
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (context) => const WalletScreen()),
              );
            },
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Logout',
            onPressed: () async {
              await _sessionManager.clearToken();
              Navigator.of(context).pushAndRemoveUntil(
                MaterialPageRoute(builder: (context) => const LoginScreen()),
                (Route<dynamic> route) => false,
              );
            },
          ),
        ],
      ),
      body: FutureBuilder<List<dynamic>>(
        future: _farmersFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          } else if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(
              child: Text('You have not linked any farmers yet.'),
            );
          }

          final farmers = snapshot.data!;
          return ListView.builder(
            padding: const EdgeInsets.all(8.0), // Add padding
            itemCount: farmers.length,
            itemBuilder: (context, index) {
              final farmer = farmers[index];
              return Card(
                elevation: 3,
                margin: const EdgeInsets.symmetric(vertical: 8.0),
                child: ListTile(
                  contentPadding: const EdgeInsets.symmetric(
                    horizontal: 16.0,
                    vertical: 8.0,
                  ),
                  leading: const CircleAvatar(child: Icon(Icons.person)),
                  title: Text(
                    farmer['name'],
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  // Combine userId and location in the subtitle
                  subtitle: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(farmer['userId']),
                      if (farmer['location'] != null &&
                          farmer['location'].isNotEmpty)
                        Text(farmer['location']),
                    ],
                  ),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (context) =>
                            ManagedFarmerScreen(farmer: farmer),
                      ),
                    );
                  },
                ),
              );
            },
          );
        },
      ),

      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          await Navigator.of(context).push(
            MaterialPageRoute(builder: (context) => const AddFarmerScreen()),
          );
          _loadFarmers();
        },
        tooltip: 'Add Farmer', // Tooltip is good for accessibility
        child: const Icon(Icons.add),
      ),
    );
  }
}
