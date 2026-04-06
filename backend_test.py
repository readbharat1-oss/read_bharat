#!/usr/bin/env python3
"""
Zyntra Tools API Testing Suite
Tests all backend endpoints for the AI email generation platform
"""

import requests
import sys
import json
import uuid
from datetime import datetime

class ZyntraAPITester:
    def __init__(self, base_url="https://ai-email-gen-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.session = requests.Session()
        self.tests_run = 0
        self.tests_passed = 0
        self.user_data = None
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = self.session.get(url, headers=test_headers)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = self.session.put(url, json=data, headers=test_headers)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if success:
                try:
                    response_data = response.json()
                    details += f", Response: {json.dumps(response_data, indent=2)[:200]}..."
                    self.log_test(name, True, details)
                    return True, response_data
                except:
                    self.log_test(name, True, details)
                    return True, {}
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Error: {response.text[:100]}"
                self.log_test(name, False, details)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test basic health endpoints"""
        print("\n" + "="*50)
        print("TESTING HEALTH & BASIC ENDPOINTS")
        print("="*50)
        
        # Test root endpoint
        self.run_test("API Root", "GET", "", 200)
        
        # Test health endpoint
        self.run_test("Health Check", "GET", "health", 200)

    def test_subscription_plans(self):
        """Test subscription plans endpoint (public)"""
        print("\n" + "="*50)
        print("TESTING SUBSCRIPTION PLANS")
        print("="*50)
        
        success, plans = self.run_test("Get Subscription Plans", "GET", "subscriptions/plans", 200)
        if success and plans:
            print(f"   Found {len(plans)} subscription plans")
            for plan in plans:
                print(f"   - {plan.get('name', 'Unknown')}: ₹{plan.get('price', 0)/100}")

    def test_user_registration(self):
        """Test user registration"""
        print("\n" + "="*50)
        print("TESTING USER REGISTRATION")
        print("="*50)
        
        # Generate unique test user
        timestamp = datetime.now().strftime("%H%M%S")
        test_email = f"testuser_{timestamp}@test.com"
        test_password = "test123456"
        test_name = f"Test User {timestamp}"
        
        user_data = {
            "email": test_email,
            "password": test_password,
            "name": test_name
        }
        
        success, response = self.run_test("User Registration", "POST", "auth/register", 200, user_data)
        if success:
            self.user_data = response
            print(f"   Registered user: {test_email}")
            print(f"   User ID: {response.get('user_id', 'N/A')}")
            return True
        return False

    def test_user_login(self):
        """Test user login with test credentials"""
        print("\n" + "="*50)
        print("TESTING USER LOGIN")
        print("="*50)
        
        # Try login with test credentials from test_credentials.md
        login_data = {
            "email": "test@zyntra.com",
            "password": "test123456"
        }
        
        success, response = self.run_test("User Login (Test Credentials)", "POST", "auth/login", 200, login_data)
        if success:
            self.user_data = response
            print(f"   Logged in as: {response.get('email', 'N/A')}")
            return True
        
        # If test credentials don't work, try with newly registered user
        if hasattr(self, 'user_data') and self.user_data:
            # We need to extract email from registration
            return True
        
        return False

    def test_auth_me(self):
        """Test getting current user data"""
        print("\n" + "="*50)
        print("TESTING AUTH/ME ENDPOINT")
        print("="*50)
        
        success, user = self.run_test("Get Current User", "GET", "auth/me", 200)
        if success:
            print(f"   User: {user.get('name', 'N/A')} ({user.get('email', 'N/A')})")
            print(f"   Plan: {user.get('subscription_plan', 'N/A')}")
            print(f"   Credits: {user.get('email_credits', 'N/A')}")
            return True
        return False

    def test_user_stats(self):
        """Test user statistics endpoint"""
        print("\n" + "="*50)
        print("TESTING USER STATS")
        print("="*50)
        
        success, stats = self.run_test("Get User Stats", "GET", "users/stats", 200)
        if success:
            print(f"   Total emails: {stats.get('total_emails_generated', 0)}")
            print(f"   Credits remaining: {stats.get('credits_remaining', 0)}")
            print(f"   Recent emails: {len(stats.get('recent_emails', []))}")
            return True
        return False

    def test_email_generation(self):
        """Test AI email generation"""
        print("\n" + "="*50)
        print("TESTING EMAIL GENERATION")
        print("="*50)
        
        email_request = {
            "email_type": "cold_email",
            "recipient_name": "John Smith",
            "recipient_company": "Acme Corp",
            "context": "I want to introduce our AI email generation platform and explore potential partnership opportunities.",
            "tone": "professional",
            "length": "medium"
        }
        
        print("   Generating email with AI (this may take a few seconds)...")
        success, email = self.run_test("Generate AI Email", "POST", "emails/generate", 200, email_request)
        if success:
            print(f"   Subject: {email.get('subject', 'N/A')}")
            print(f"   Body preview: {email.get('body', '')[:100]}...")
            print(f"   Email ID: {email.get('id', 'N/A')}")
            return True
        return False

    def test_email_history(self):
        """Test email history retrieval"""
        print("\n" + "="*50)
        print("TESTING EMAIL HISTORY")
        print("="*50)
        
        success, emails = self.run_test("Get Email History", "GET", "emails/history", 200)
        if success:
            print(f"   Found {len(emails)} emails in history")
            if emails:
                latest = emails[0]
                print(f"   Latest: {latest.get('subject', 'N/A')}")
            return True
        return False

    def test_subscription_order(self):
        """Test subscription order creation (mock)"""
        print("\n" + "="*50)
        print("TESTING SUBSCRIPTION ORDER (MOCK)")
        print("="*50)
        
        order_data = {
            "plan_id": "pro"
        }
        
        success, order = self.run_test("Create Subscription Order", "POST", "subscriptions/create-order", 200, order_data)
        if success:
            print(f"   Order ID: {order.get('order_id', 'N/A')}")
            print(f"   Amount: ₹{order.get('amount', 0)/100}")
            print(f"   Mock: {order.get('mock', False)}")
            return True
        return False

    def test_logout(self):
        """Test user logout"""
        print("\n" + "="*50)
        print("TESTING LOGOUT")
        print("="*50)
        
        success, response = self.run_test("User Logout", "POST", "auth/logout", 200)
        if success:
            print("   Successfully logged out")
            return True
        return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Zyntra Tools API Testing Suite")
        print(f"📍 Testing against: {self.base_url}")
        print(f"⏰ Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        # Test sequence
        self.test_health_check()
        self.test_subscription_plans()
        
        # Auth flow
        if self.test_user_registration():
            self.test_auth_me()
            self.test_user_stats()
            self.test_email_generation()
            self.test_email_history()
            self.test_subscription_order()
            self.test_logout()
        else:
            # Try with existing test credentials
            if self.test_user_login():
                self.test_auth_me()
                self.test_user_stats()
                self.test_email_generation()
                self.test_email_history()
                self.test_subscription_order()
                self.test_logout()

        # Print final results
        print("\n" + "="*60)
        print("🏁 TESTING COMPLETE")
        print("="*60)
        print(f"📊 Tests passed: {self.tests_passed}/{self.tests_run}")
        print(f"✅ Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed < self.tests_run:
            print("\n❌ Failed tests:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"   - {result['test']}: {result['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test runner"""
    tester = ZyntraAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())