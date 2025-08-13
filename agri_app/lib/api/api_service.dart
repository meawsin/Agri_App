// lib/api/api_service.dart
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  // For Android Emulator, 10.0.2.2 points to your computer's localhost.
  // For iOS Simulator, use 'localhost'.
  // For a real device, use your computer's network IP address.
  final String _baseUrl = "http://192.168.1.101:5000/api";

  // Method to register a new user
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
      // It's helpful to return the error message from the server
      final error = jsonDecode(response.body);
      throw Exception('Failed to register: ${error['message']}');
    }
  }

  // Method to log in a user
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
      // If login is successful, extract and return the token
      final data = jsonDecode(response.body);
      return data['token'];
    } else {
      final error = jsonDecode(response.body);
      throw Exception('Failed to login: ${error['message']}');
    }
  }
}