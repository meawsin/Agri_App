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
            itemCount: farmers.length,
            itemBuilder: (context, index) {
              final farmer = farmers[index];
              return Card(
                margin: const EdgeInsets.all(8.0),
                child: ListTile(
                  leading: const Icon(Icons.person, size: 40),
                  title: Text(farmer['name']),
                  subtitle: Text(farmer['userId']),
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
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          final result = await Navigator.of(context).push(
            MaterialPageRoute(builder: (context) => const AddFarmerScreen()),
          );
          if (result == true) {
            _loadFarmers(); // Refresh the list
          }
        },
        icon: const Icon(Icons.person_add),
        label: const Text('Add Farmer'),
      ),
    );
  }
}
