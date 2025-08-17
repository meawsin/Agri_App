    // lib/features/farmer_dashboard/widgets/add_crop_screen.dart
    import 'package:flutter/material.dart';
    import 'package:agri_app/api/api_service.dart';
    import 'package:agri_app/shared/utils/session_manager.dart';

    class AddCropScreen extends StatefulWidget {
      const AddCropScreen({super.key});

      @override
      State<AddCropScreen> createState() => _AddCropScreenState();
    }

    class _AddCropScreenState extends State<AddCropScreen> {
      final _formKey = GlobalKey<FormState>();
      final _apiService = ApiService();
      final _sessionManager = SessionManager();
      bool _isLoading = false;

      // Form Controllers
      final _cropNameController = TextEditingController();
      final _quantityController = TextEditingController();
      final _priceController = TextEditingController();
      final _moistureController = TextEditingController();
      double _freshnessRating = 3.0;
      bool _isPestFree = false;

      @override
      void dispose() {
        _cropNameController.dispose();
        _quantityController.dispose();
        _priceController.dispose();
        _moistureController.dispose();
        super.dispose();
      }

      void _submitCrop() async {
        if (!_formKey.currentState!.validate()) return;
        setState(() { _isLoading = true; });

        try {
          final token = await _sessionManager.getToken();
          if (token == null) throw Exception('Authentication Error');

          final qcData = {
            'moisturePercentage': double.parse(_moistureController.text),
            'freshnessRating': _freshnessRating.toInt(),
            'isPestFree': _isPestFree,
          };

          await _apiService.createCrop(
            token: token,
            cropName: _cropNameController.text,
            quantity: double.parse(_quantityController.text),
            price: double.parse(_priceController.text),
            images: ['https://via.placeholder.com/150'],
            qcChecklist: qcData,
          );

          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Crop listed successfully!')),
            );
            Navigator.of(context).pop(true);
          }
        } catch (e) {
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
          }
        } finally {
          if (mounted) {
            setState(() { _isLoading = false; });
          }
        }
      }

      @override
      Widget build(BuildContext context) {
        return Scaffold(
          appBar: AppBar(title: const Text('List a New Crop')),
          body: Form(
            key: _formKey,
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TextFormField(
                    controller: _cropNameController,
                    decoration: const InputDecoration(labelText: 'Crop Name'),
                    validator: (v) => v!.isEmpty ? 'Required' : null,
                  ),
                  const SizedBox(height: 16),
                  TextFormField(
                    controller: _quantityController,
                    decoration: const InputDecoration(labelText: 'Quantity (in kg)'),
                    keyboardType: TextInputType.number,
                    validator: (v) => v!.isEmpty ? 'Required' : null,
                  ),
                  const SizedBox(height: 16),
                  TextFormField(
                    controller: _priceController,
                    decoration: const InputDecoration(labelText: 'Price (per kg)'),
                    keyboardType: TextInputType.number,
                    validator: (v) => v!.isEmpty ? 'Required' : null,
                  ),
                  const Divider(height: 32),
                  Text('Quality Control', style: Theme.of(context).textTheme.titleLarge),
                  const SizedBox(height: 16),
                  TextFormField(
                    controller: _moistureController,
                    decoration: const InputDecoration(labelText: 'Moisture %'),
                    keyboardType: TextInputType.number,
                    validator: (v) => v!.isEmpty ? 'Required' : null,
                  ),
                  const SizedBox(height: 16),
                  Text('Freshness Rating: ${_freshnessRating.toInt()}/5'),
                  Slider(
                    value: _freshnessRating,
                    min: 1,
                    max: 5,
                    divisions: 4,
                    label: _freshnessRating.round().toString(),
                    onChanged: (double value) {
                      setState(() {
                        _freshnessRating = value;
                      });
                    },
                  ),
                  SwitchListTile(
                    title: const Text('Pest-Free'),
                    value: _isPestFree,
                    onChanged: (bool value) {
                      setState(() {
                        _isPestFree = value;
                      });
                    },
                  ),
                  const SizedBox(height: 24),
                  _isLoading
                      ? const Center(child: CircularProgressIndicator())
                      : ElevatedButton(
                          onPressed: _submitCrop,
                          child: const Text('List Crop'),
                        ),
                ],
              ),
            ),
          ),
        );
      }
    }
    