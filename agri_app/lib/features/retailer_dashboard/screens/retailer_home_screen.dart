// lib/features/retailer_dashboard/screens/retailer_home_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/api/api_service.dart';
import 'package:agri_app/shared/utils/session_manager.dart';
import 'package:agri_app/features/auth/screens/login_screen.dart';
import 'package:agri_app/features/retailer_dashboard/widgets/crop_detail_screen.dart';
import 'package:agri_app/features/wallet/screens/wallet_screen.dart'; // <-- Import WalletScreen

class RetailerHomeScreen extends StatefulWidget {
  const RetailerHomeScreen({super.key});

  @override
  State<RetailerHomeScreen> createState() => _RetailerHomeScreenState();
}

class _RetailerHomeScreenState extends State<RetailerHomeScreen> {
  final ApiService _apiService = ApiService();
  final SessionManager _sessionManager = SessionManager();
  Future<List<dynamic>>? _cropsFuture;

  @override
  void initState() {
    super.initState();
    _loadAllCrops();
  }

  void _loadAllCrops() async {
    final token = await _sessionManager.getToken();
    if (token != null) {
      setState(() {
        _cropsFuture = _apiService.getAllAvailableCrops(token);
      });
    }
  }

  Color _getQualityBadgeColor(String grade) {
    switch (grade) {
      case 'Premium':
        return Colors.amber[700]!;
      case 'Standard':
        return Colors.green;
      case 'Low-grade':
        return Colors.orange;
      default:
        return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Marketplace'),
        actions: [
          // vvvvvv THIS IS THE NEW BUTTON vvvvvv
          IconButton(
            icon: const Icon(Icons.account_balance_wallet_outlined),
            tooltip: 'My Wallet',
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (context) => const WalletScreen()),
              );
            },
          ),
          // ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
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
      body: RefreshIndicator(
        onRefresh: () async {
          _loadAllCrops();
        },
        child: FutureBuilder<List<dynamic>>(
          future: _cropsFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            } else if (snapshot.hasError) {
              return Center(child: Text('Error: ${snapshot.error}'));
            } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
              return const Center(
                child: Text(
                  'No crops are currently available in the marketplace.',
                  textAlign: TextAlign.center,
                ),
              );
            }

            final crops = snapshot.data!;
            return ListView.builder(
              padding: const EdgeInsets.all(8.0),
              itemCount: crops.length,
              itemBuilder: (context, index) {
                final crop = crops[index];
                final lister = crop['lister'];

                return Card(
                  elevation: 3,
                  margin: const EdgeInsets.symmetric(vertical: 8.0),
                  child: Padding(
                    padding: const EdgeInsets.all(12.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          crop['cropName'],
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: _getQualityBadgeColor(crop['qualityGrade']),
                            borderRadius: BorderRadius.circular(5),
                          ),
                          child: Text(
                            crop['qualityGrade'],
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 12,
                            ),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Row(
                          children: [
                            Image.network(
                              crop['images'][0],
                              width: 80,
                              height: 80,
                              fit: BoxFit.cover,
                              errorBuilder: (context, error, stackTrace) {
                                return const Icon(
                                  Icons.eco,
                                  size: 80,
                                  color: Colors.grey,
                                );
                              },
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Farmer: ${lister != null ? lister['name'] : 'N/A'}',
                                  ),
                                  Text(
                                    'Location: ${lister != null ? lister['location'] : 'N/A'}',
                                  ),
                                  Text('Available: ${crop['quantity']} kg'),
                                  Text(
                                    'Price: ৳${crop['price']}/kg',
                                    style: TextStyle(
                                      fontWeight: FontWeight.bold,
                                      color: Theme.of(context).primaryColor,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Align(
                          alignment: Alignment.centerRight,
                          child: ElevatedButton(
                            onPressed: () async {
                              final result = await Navigator.of(context).push(
                                MaterialPageRoute(
                                  builder: (context) =>
                                      CropDetailScreen(crop: crop),
                                ),
                              );
                              if (result == true) {
                                _loadAllCrops();
                              }
                            },
                            child: const Text('Buy Now'),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            );
          },
        ),
      ),
    );
  }
}
