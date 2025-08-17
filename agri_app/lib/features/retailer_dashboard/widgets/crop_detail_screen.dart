// lib/features/retailer_dashboard/widgets/crop_detail_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/api/api_service.dart';
import 'package:agri_app/shared/utils/session_manager.dart';

class CropDetailScreen extends StatefulWidget {
  final Map<String, dynamic> crop;

  const CropDetailScreen({super.key, required this.crop});

  @override
  State<CropDetailScreen> createState() => _CropDetailScreenState();
}

class _CropDetailScreenState extends State<CropDetailScreen> {
  final _quantityController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  final ApiService _apiService = ApiService();
  final SessionManager _sessionManager = SessionManager();
  bool _isLoading = false;

  void _placeOrder() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }

    setState(() {
      _isLoading = true;
    });

    try {
      final token = await _sessionManager.getToken();
      if (token == null) {
        throw Exception('You are not logged in.');
      }

      final quantity = double.parse(_quantityController.text);
      final totalPrice = quantity * widget.crop['price'];

      await _apiService.placeOrder(
        token: token,
        cropId: widget.crop['_id'],
        quantity: quantity,
        totalPrice: totalPrice,
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Order placed successfully!')),
        );
        Navigator.of(context).pop(true); // Pop with a 'true' result to indicate success
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString())),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final lister = widget.crop['lister'] ?? {};
    
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.crop['cropName']),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Image.network(
                widget.crop['images'][0],
                height: 200,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return const Icon(Icons.eco, size: 200, color: Colors.grey);
                },
              ),
            ),
            const SizedBox(height: 24),
            Text(
              widget.crop['cropName'],
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 8),
            Text(
              'Sold by: ${lister['name'] ?? 'N/A'} from ${lister['location'] ?? 'N/A'}',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 16),
            Text(
              'Price: ৳${widget.crop['price']}/kg',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: Theme.of(context).primaryColor,
              ),
            ),
            const SizedBox(height: 8),
            Text('Available Quantity: ${widget.crop['quantity']} kg'),
            const Divider(height: 40),
            Text(
              'Place Your Order',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 16),
            Form(
              key: _formKey,
              child: TextFormField(
                controller: _quantityController,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                  labelText: 'Enter Quantity (in kg)',
                  border: OutlineInputBorder(),
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter a quantity';
                  }
                  try {
                    if (double.parse(value) > widget.crop['quantity']) {
                      return 'Quantity cannot exceed available stock';
                    }
                     if (double.parse(value) <= 0) {
                      return 'Quantity must be greater than 0';
                    }
                  } catch (e) {
                    return 'Please enter a valid number';
                  }
                  return null;
                },
              ),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: _isLoading
                  ? const Center(child: CircularProgressIndicator())
                  : ElevatedButton(
                      onPressed: _placeOrder,
                      child: const Text('Confirm Purchase'),
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
