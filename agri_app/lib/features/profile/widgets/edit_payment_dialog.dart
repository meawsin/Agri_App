// lib/features/profile/widgets/edit_payment_dialog.dart
import 'package:flutter/material.dart';

class EditPaymentDialog extends StatefulWidget {
  final Map<String, dynamic> initialPaymentMethod;

  const EditPaymentDialog({super.key, required this.initialPaymentMethod});

  @override
  State<EditPaymentDialog> createState() => _EditPaymentDialogState();
}

class _EditPaymentDialogState extends State<EditPaymentDialog> {
  late TextEditingController _methodController;
  late TextEditingController _detailsController;
  final _formKey = GlobalKey<FormState>();

  @override
  void initState() {
    super.initState();
    _methodController = TextEditingController(text: widget.initialPaymentMethod['method'] ?? '');
    _detailsController = TextEditingController(text: widget.initialPaymentMethod['details'] ?? '');
  }

  @override
  void dispose() {
    _methodController.dispose();
    _detailsController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Edit Payment Method'),
      content: Form(
        key: _formKey,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextFormField(
              controller: _methodController,
              decoration: const InputDecoration(
                labelText: 'Method (e.g., bKash, Bank)',
              ),
              validator: (value) => value!.isEmpty ? 'Please enter a method' : null,
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _detailsController,
              decoration: const InputDecoration(
                labelText: 'Details (e.g., Phone or Account #)',
              ),
              validator: (value) => value!.isEmpty ? 'Please enter details' : null,
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            if (_formKey.currentState!.validate()) {
              // Return the new data as a map
              final newPaymentData = {
                'method': _methodController.text,
                'details': _detailsController.text,
              };
              Navigator.of(context).pop(newPaymentData);
            }
          },
          child: const Text('Save'),
        ),
      ],
    );
  }
}
