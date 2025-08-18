// lib/features/agent_dashboard/screens/managed_farmer_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/api/api_service.dart';
import 'package:agri_app/shared/theme/app_colors.dart';
import 'package:agri_app/shared/utils/session_manager.dart';
import 'package:agri_app/features/agent_dashboard/widgets/add_crop_for_agent_screen.dart';

class ManagedFarmerScreen extends StatefulWidget {
  final Map<String, dynamic> farmer;

  const ManagedFarmerScreen({super.key, required this.farmer});

  @override
  State<ManagedFarmerScreen> createState() => _ManagedFarmerScreenState();
}

class _ManagedFarmerScreenState extends State<ManagedFarmerScreen> {
  final ApiService _apiService = ApiService();
  final SessionManager _sessionManager = SessionManager();
  Future<List<dynamic>>? _cropsFuture;

  @override
  void initState() {
    super.initState();
    _loadManagedCrops();
  }

  void _loadManagedCrops() async {
    final token = await _sessionManager.getToken();
    if (token != null) {
      setState(() {
        _cropsFuture = _apiService.getManagedCrops(token, widget.farmer['_id']);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text("${widget.farmer['name']}'s Crops"),
      ),
      body: FutureBuilder<List<dynamic>>(
        future: _cropsFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          } else if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
            // Updated Empty State UI
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.eco_outlined,
                    size: 64,
                    color: AppColors.primaryGreen.withOpacity(0.5),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'No Crops Listed Yet',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Add the first crop for ${widget.farmer['name']}',
                    style: Theme.of(context).textTheme.bodyMedium,
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            );
          }

          final crops = snapshot.data!;
          return ListView.builder(
            padding: const EdgeInsets.fromLTRB(8, 8, 8, 80), // Padding for FAB
            itemCount: crops.length,
            itemBuilder: (context, index) {
              final crop = crops[index];
              return _buildCropCard(crop); // Use the new card builder
            },
          );
        },
      ),
      // Updated Floating Action Button
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          final result = await Navigator.of(context).push(
            MaterialPageRoute(
              builder: (context) => AddCropForAgentScreen(
                farmerId: widget.farmer['_id'],
                farmerName: widget.farmer['name'],
              ),
            ),
          );
          if (result == true) {
            _loadManagedCrops(); // Refresh the list
          }
        },
        tooltip: 'Add Crop for Farmer',
        child: const Icon(Icons.add),
      ),
    );
  }

  // Card builder copied from FarmerHomeScreen for consistency
  Widget _buildCropCard(Map<String, dynamic> crop) {
    return Card(
      elevation: 3,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: SizedBox(
                width: 80,
                height: 80,
                child: crop['images'] != null && crop['images'].isNotEmpty
                    ? Image.network(
                        crop['images'][0],
                        fit: BoxFit.cover,
                        errorBuilder: (context, error, stackTrace) {
                          return Container(
                            color: AppColors.lightGrey,
                            child: Icon(
                              Icons.eco,
                              size: 40,
                              color: AppColors.primaryGreen.withOpacity(0.5),
                            ),
                          );
                        },
                      )
                    : Container(
                        color: AppColors.lightGrey,
                        child: Icon(
                          Icons.eco,
                          size: 40,
                          color: AppColors.primaryGreen.withOpacity(0.5),
                        ),
                      ),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    crop['cropName'] ?? 'Unknown Crop',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${crop['quantity'] ?? 0} kg available',
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: Theme.of(context).textTheme.bodyMedium?.color?.withOpacity(0.7),
                        ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    '৳${crop['price'] ?? 0}/kg',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          color: AppColors.primaryGreen,
                          fontWeight: FontWeight.w600,
                        ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}