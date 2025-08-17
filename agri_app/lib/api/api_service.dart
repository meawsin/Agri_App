// lib/api/api_service.dart
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  final String _baseUrl = "http://192.168.1.109:5000/api";

  Future<Map<String, dynamic>> registerUser({
    required String userId,
    required String password,
    required String name,
    required String userType,
  }) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/users/register'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: jsonEncode(<String, String>{
        'userId': userId,
        'password': password,
        'name': name,
        'userType': userType,
      }),
    );
    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to register: ${error['message']}');
    }
  }

  Future<String> loginUser({
    required String userId,
    required String password,
  }) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/users/login'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: jsonEncode(<String, String>{
        'userId': userId,
        'password': password,
      }),
    );
    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['token'];
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to login: ${error['message']}');
    }
  }

  Future<Map<String, dynamic>> createCrop({
    required String token,
    required String cropName,
    required double quantity,
    required double price,
    required List<String> images,
    required Map<String, dynamic> qcChecklist,
  }) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/crops'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, dynamic>{
        'cropName': cropName,
        'quantity': quantity,
        'price': price,
        'images': images,
        'qcChecklist': qcChecklist,
      }),
    );
    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to create crop: ${error['message']}');
    }
  }

  Future<List<dynamic>> getMyCrops(String token) async {
    final response = await http.get(
      Uri.parse('$_baseUrl/crops/my-crops'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to load crops: ${error['message']}');
    }
  }

  Future<List<dynamic>> getAllAvailableCrops(String token) async {
    final response = await http.get(
      Uri.parse('$_baseUrl/crops'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to load crops: ${error['message']}');
    }
  }

  Future<List<dynamic>> getMyFarmers(String token) async {
    final response = await http.get(
      Uri.parse('$_baseUrl/agent/my-farmers'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to load farmers: ${error['message']}');
    }
  }

  Future<Map<String, dynamic>> linkFarmer(
    String token,
    String farmerMobileNumber,
  ) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/agent/link-farmer'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, String>{
        'farmerMobileNumber': farmerMobileNumber,
      }),
    );
    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to link farmer: ${error['message']}');
    }
  }

  Future<Map<String, dynamic>> placeOrder({
    required String token,
    required String cropId,
    required double quantity,
    required double totalPrice,
  }) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/orders'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, dynamic>{
        'cropId': cropId,
        'quantity': quantity,
        'totalPrice': totalPrice,
      }),
    );
    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to place order: ${error['message']}');
    }
  }

  Future<Map<String, dynamic>> getMyWallet(String token) async {
    final response = await http.get(
      Uri.parse('$_baseUrl/wallets/my-wallet'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Failed to load wallet details');
    }
  }

  Future<List<dynamic>> getTransactions(String token, String walletId) async {
    final response = await http.get(
      Uri.parse('$_baseUrl/transactions/wallet/$walletId'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Failed to load transactions');
    }
  }

  Future<Map<String, dynamic>> addMoneyToWallet(
    String token,
    double amount,
  ) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/wallets/add-money'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, dynamic>{'amount': amount}),
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to add money: ${error['message']}');
    }
  }

  Future<Map<String, dynamic>> createProductionPlan({
    required String token,
    required Map<String, dynamic> planData,
  }) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/plans'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(planData),
    );
    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to create plan: ${error['message']}');
    }
  }

  Future<List<dynamic>> getManagedCrops(String token, String farmerId) async {
    final response = await http.get(
      Uri.parse('$_baseUrl/agent/farmer-crops/$farmerId'),
      headers: {'Authorization': 'Bearer $token'},
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Failed to load managed crops');
    }
  }

  Future<Map<String, dynamic>> createAndLinkFarmer({
    required String token,
    required String name,
    required String mobileNumber,
    required String password,
    String? location,
  }) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/agent/create-and-link-farmer'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, String>{
        'name': name,
        'mobileNumber': mobileNumber,
        'password': password,
        'location': location ?? '',
      }),
    );
    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to create farmer: ${error['message']}');
    }
  }

  // This is the single, correct version of the function
  Future<Map<String, dynamic>> createCropForFarmer({
    required String token,
    required String farmerId,
    required String cropName,
    required double quantity,
    required double price,
    required List<String> images,
    required Map<String, dynamic> qcChecklist,
  }) async {
    final response = await http.post(
      Uri.parse('$_baseUrl/agent/farmer-crops'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, dynamic>{
        'farmerId': farmerId,
        'cropName': cropName,
        'quantity': quantity,
        'price': price,
        'images': images,
        'qcChecklist': qcChecklist,
      }),
    );
    if (response.statusCode == 201) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to create crop for farmer: ${error['message']}');
    }
  }

  Future<Map<String, dynamic>> getUserProfile(String token) async {
    final response = await http.get(
      Uri.parse('$_baseUrl/users/profile'),
      headers: {'Authorization': 'Bearer $token'},
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Failed to load profile');
    }
  }

  Future<Map<String, dynamic>> updateUserProfile(
    String token,
    Map<String, dynamic> profileData,
  ) async {
    final response = await http.put(
      Uri.parse('$_baseUrl/users/profile'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(profileData),
    );
    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Failed to update profile');
    }
  }

  Future<Map<String, dynamic>> changePassword({
    required String token,
    required String oldPassword,
    required String newPassword,
  }) async {
    final response = await http.put(
      Uri.parse('$_baseUrl/users/change-password'),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, String>{
        'oldPassword': oldPassword,
        'newPassword': newPassword,
      }),
    );

    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to change password: ${error['message']}');
    }
  }
}
