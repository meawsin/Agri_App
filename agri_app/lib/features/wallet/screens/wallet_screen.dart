// lib/features/wallet/screens/wallet_screen.dart
import 'package:flutter/material.dart';
import 'package:agri_app/api/api_service.dart';
import 'package:agri_app/shared/utils/session_manager.dart';
import 'package:intl/intl.dart';

class WalletScreen extends StatefulWidget {
  const WalletScreen({super.key});

  @override
  State<WalletScreen> createState() => _WalletScreenState();
}

class _WalletScreenState extends State<WalletScreen> {
  final ApiService _apiService = ApiService();
  final SessionManager _sessionManager = SessionManager();
  Map<String, dynamic>? _walletData;
  List<dynamic>? _transactions;
  String? _userType;
  bool _isLoading = true;
  String? _errorMessage; // To store a specific error message

  @override
  void initState() {
    super.initState();
    _loadWalletData();
  }

  Future<void> _loadWalletData() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null; // Clear previous errors
    });
    try {
      final token = await _sessionManager.getToken();
      if (token == null) {
        throw Exception('Authentication error. Please log in again.');
      }

      // Step 1: Get User Type
      _userType = await _sessionManager.getUserType();
      if (_userType == null) {
        throw Exception('Could not determine user type from token.');
      }

      // Step 2: Get Wallet Data
      _walletData = await _apiService.getMyWallet(token);

      // Step 3: Get Transactions
      _transactions = await _apiService.getTransactions(
        token,
        _walletData!['_id'],
      );

      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _errorMessage = e.toString(); // Store the specific error
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My Wallet')),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _errorMessage != null
          ? Center(
              // If there's an error, display it clearly
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Text(
                  'Failed to load wallet data:\n\n$_errorMessage',
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Colors.red),
                ),
              ),
            )
          : RefreshIndicator(
              onRefresh: _loadWalletData,
              child: CustomScrollView(
                slivers: [
                  SliverToBoxAdapter(child: _buildBalanceCard()),
                  if (_userType == 'Retailer')
                    SliverToBoxAdapter(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16.0),
                        child: ElevatedButton.icon(
                          icon: const Icon(Icons.add_circle),
                          label: const Text('Add Money'),
                          onPressed: _showAddMoneyDialog,
                        ),
                      ),
                    ),
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(16, 24, 16, 8),
                      child: Text(
                        'Transaction History',
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                    ),
                  ),
                  _buildTransactionList(),
                ],
              ),
            ),
    );
  }

  // ... (_showAddMoneyDialog, _performDeposit, _buildBalanceCard, and _buildTransactionList methods are unchanged)
  void _showAddMoneyDialog() {
    final amountController = TextEditingController();
    final formKey = GlobalKey<FormState>();

    showDialog(
      context: context,
      builder: (context) {
        return AlertDialog(
          title: const Text('Add Money to Wallet'),
          content: Form(
            key: formKey,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextFormField(
                  controller: amountController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'Amount (BDT)',
                    prefixText: '৳',
                  ),
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please enter an amount';
                    }
                    try {
                      if (double.parse(value) <= 0) {
                        return 'Amount must be positive';
                      }
                    } catch (e) {
                      return 'Invalid amount';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 8),
                const Text(
                  'Simulating a deposit from bKash/Bank.',
                  style: TextStyle(fontSize: 12, color: Colors.grey),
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
              onPressed: () async {
                if (formKey.currentState!.validate()) {
                  Navigator.of(context).pop();
                  _performDeposit(double.parse(amountController.text));
                }
              },
              child: const Text('Deposit'),
            ),
          ],
        );
      },
    );
  }

  Future<void> _performDeposit(double amount) async {
    setState(() {
      _isLoading = true;
    });
    try {
      final token = await _sessionManager.getToken();
      if (token == null) throw Exception('Not logged in');

      final result = await _apiService.addMoneyToWallet(token, amount);
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(result['message'])));
      }
      await _loadWalletData();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(e.toString())));
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  Widget _buildBalanceCard() {
    final balance = _walletData?['balance'] ?? 0;
    return Card(
      margin: const EdgeInsets.all(16.0),
      elevation: 5,
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          children: [
            const Text(
              'CURRENT BALANCE',
              style: TextStyle(fontSize: 16, color: Colors.grey),
            ),
            const SizedBox(height: 8),
            Text(
              '৳${balance.toStringAsFixed(2)}',
              style: TextStyle(
                fontSize: 36,
                fontWeight: FontWeight.bold,
                color: Theme.of(context).primaryColor,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTransactionList() {
    if (_transactions == null || _transactions!.isEmpty) {
      return const SliverToBoxAdapter(
        child: Center(
          child: Padding(
            padding: EdgeInsets.all(32.0),
            child: Text('No transactions yet.'),
          ),
        ),
      );
    }
    return SliverList(
      delegate: SliverChildBuilderDelegate((context, index) {
        final transaction = _transactions![index];
        final isCredit = transaction['type'] == 'Credit';
        final amount = transaction['amount'];
        final date = DateTime.parse(transaction['createdAt']);
        final formattedDate = DateFormat('MMM d, yyyy, hh:mm a').format(date);

        // Determine the transaction party
        String party = '';
        if (isCredit && transaction['fromUser'] != null) {
          party = 'From: ${transaction['fromUser']['name']}';
        } else if (!isCredit && transaction['toUser'] != null) {
          party = 'To: ${transaction['toUser']['name']}';
        }

        return ListTile(
          leading: Icon(
            isCredit ? Icons.arrow_downward : Icons.arrow_upward,
            color: isCredit ? Colors.green : Colors.red,
          ),
          title: Text(transaction['description'] ?? transaction['purpose']),
          subtitle: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [if (party.isNotEmpty) Text(party), Text(formattedDate)],
          ),
          trailing: Text(
            '${isCredit ? '+' : '-'} ৳${amount.toStringAsFixed(2)}',
            style: TextStyle(
              color: isCredit ? Colors.green : Colors.red,
              fontWeight: FontWeight.bold,
            ),
          ),
        );
      }, childCount: _transactions!.length),
    );
  }
}
