// lib/features/farmer_dashboard/widgets/add_plan_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/api/api_service.dart';
import 'package:agri_app/shared/utils/session_manager.dart';
import 'package:intl/intl.dart';

class AddPlanScreen extends StatefulWidget {
  const AddPlanScreen({super.key});

  @override
  State<AddPlanScreen> createState() => _AddPlanScreenState();
}

class _AddPlanScreenState extends State<AddPlanScreen> {
  final _formKey = GlobalKey<FormState>();
  final _apiService = ApiService();
  final _sessionManager = SessionManager();
  bool _isLoading = false;

  // Form Controllers
  final _cropNameController = TextEditingController();
  final _varietyController = TextEditingController();
  final _yieldController = TextEditingController();
  DateTime? _seedlingDate;
  DateTime? _harvestDate;
  String? _farmingMethod;

  @override
  void dispose() {
    _cropNameController.dispose();
    _varietyController.dispose();
    _yieldController.dispose();
    super.dispose();
  }

  Future<void> _selectDate(BuildContext context, {required bool isSeedlingDate}) async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: DateTime.now(),
      firstDate: DateTime(2020),
      lastDate: DateTime(2030),
    );
    if (picked != null) {
      setState(() {
        if (isSeedlingDate) {
          _seedlingDate = picked;
        } else {
          _harvestDate = picked;
        }
      });
    }
  }

  void _submitPlan() async {
     if (!_formKey.currentState!.validate()) return;

     setState(() { _isLoading = true; });

     try {
       final token = await _sessionManager.getToken();
       if (token == null) throw Exception('Authentication Error');

       final planData = {
         'cropName': _cropNameController.text,
         'cropVariety': _varietyController.text,
         'seedlingDate': _seedlingDate!.toIso8601String(),
         'tentativeHarvestDate': _harvestDate!.toIso8601String(),
         'expectedYield': double.parse(_yieldController.text),
         'farmingMethod': _farmingMethod,
         // Add other fields like fertilizer, pesticide here if you have controllers for them
       };

       await _apiService.createProductionPlan(token: token, planData: planData);

       if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(
           const SnackBar(content: Text('Production Plan Saved!')),
         );
         Navigator.of(context).pop();
       }

     } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(e.toString())),
          );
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
      appBar: AppBar(title: const Text('Add Production Plan')),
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
                controller: _varietyController,
                decoration: const InputDecoration(labelText: 'Crop Variety'),
              ),
              const SizedBox(height: 16),
              _buildDatePickerField(
                context: context,
                label: 'Date of Seedling',
                date: _seedlingDate,
                onTap: () => _selectDate(context, isSeedlingDate: true),
              ),
              const SizedBox(height: 16),
               _buildDatePickerField(
                context: context,
                label: 'Tentative Harvest Date',
                date: _harvestDate,
                onTap: () => _selectDate(context, isSeedlingDate: false),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _yieldController,
                decoration: const InputDecoration(labelText: 'Expected Yield (kg)'),
                keyboardType: TextInputType.number,
                validator: (v) => v!.isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                decoration: const InputDecoration(labelText: 'Farming Method'),
                initialValue: _farmingMethod,
                items: ['Organic', 'Conventional', 'Mixed'].map((String method) {
                  return DropdownMenuItem<String>(value: method, child: Text(method));
                }).toList(),
                onChanged: (val) => setState(() => _farmingMethod = val),
                validator: (v) => v == null ? 'Required' : null,
              ),
              const SizedBox(height: 32),
              _isLoading
                ? const Center(child: CircularProgressIndicator())
                : ElevatedButton(
                    onPressed: _submitPlan,
                    child: const Text('Save Plan'),
                  ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDatePickerField({
    required BuildContext context,
    required String label,
    required DateTime? date,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      child: InputDecorator(
        decoration: InputDecoration(
          labelText: label,
          border: const OutlineInputBorder(),
        ),
        child: Text(
          date != null ? DateFormat('MMMM d, yyyy').format(date) : 'Select a date',
        ),
      ),
    );
  }
}
