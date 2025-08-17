// lib/features/agent_dashboard/screens/managed_farmer_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/api/api_service.dart';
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
            return const Center(child: Text('This farmer has no crops listed.'));
          }

          final crops = snapshot.data!;
          return ListView.builder(
            itemCount: crops.length,
            itemBuilder: (context, index) {
              final crop = crops[index];
              return Card(
                margin: const EdgeInsets.all(8.0),
                child: ListTile(
                  title: Text(crop['cropName']),
                  subtitle: Text('${crop['quantity']} kg'),
                  trailing: Text('৳${crop['price']}/kg'),
                ),
              );
            },
          );
        },
      ),
      floatingActionButton: FloatingActionButton.extended(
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
        icon: const Icon(Icons.add),
        label: const Text('Add Crop for Farmer'),
      ),
    );
  }
}
