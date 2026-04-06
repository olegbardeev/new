#!/usr/bin/env python3
"""
Backend API Testing for Flight and Hotel Comparison Platform
Tests all API endpoints for correct response structure and affiliate links
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Backend URL from frontend/.env
BACKEND_URL = "https://flydoha-ios.preview.emergentagent.com/api"

def test_endpoint(method, endpoint, params=None, expected_status=200):
    """Test an API endpoint and return response data"""
    url = f"{BACKEND_URL}{endpoint}"
    try:
        if method.upper() == "GET":
            response = requests.get(url, params=params, timeout=30)
        else:
            response = requests.request(method, url, params=params, timeout=30)
        
        print(f"\n{'='*60}")
        print(f"Testing: {method} {endpoint}")
        print(f"URL: {url}")
        if params:
            print(f"Params: {params}")
        print(f"Status: {response.status_code}")
        
        if response.status_code != expected_status:
            print(f"❌ FAILED: Expected status {expected_status}, got {response.status_code}")
            print(f"Response: {response.text}")
            return None, False
        
        try:
            data = response.json()
            print(f"✅ SUCCESS: Status {response.status_code}")
            return data, True
        except json.JSONDecodeError:
            print(f"❌ FAILED: Invalid JSON response")
            print(f"Response: {response.text}")
            return None, False
            
    except requests.exceptions.RequestException as e:
        print(f"\n{'='*60}")
        print(f"Testing: {method} {endpoint}")
        print(f"❌ FAILED: Request error - {e}")
        return None, False

def validate_affiliate_link(url, expected_marker):
    """Validate that affiliate link contains the correct marker"""
    if not url or not isinstance(url, str):
        return False, "URL is empty or not a string"
    
    if expected_marker not in url:
        return False, f"Missing affiliate marker '{expected_marker}'"
    
    if not url.startswith(('http://', 'https://')):
        return False, "URL is not a valid HTTP/HTTPS URL"
    
    return True, "Valid affiliate link"

def validate_image_url(url):
    """Validate that image URL is a valid HTTP URL"""
    if not url or not isinstance(url, str):
        return False, "Image URL is empty or not a string"
    
    if not url.startswith(('http://', 'https://')):
        return False, "Image URL is not a valid HTTP/HTTPS URL"
    
    return True, "Valid image URL"

def test_flight_deals():
    """Test GET /api/flights/deals endpoint"""
    print(f"\n{'='*80}")
    print("TESTING FLIGHT DEALS API")
    print(f"{'='*80}")
    
    # Test with default parameters
    data, success = test_endpoint("GET", "/flights/deals")
    if not success:
        return False
    
    # Validate response structure
    if not data.get("success"):
        print("❌ FAILED: Response success is not true")
        return False
    
    deals = data.get("deals", [])
    if not isinstance(deals, list):
        print("❌ FAILED: deals is not a list")
        return False
    
    if len(deals) < 5:
        print(f"❌ FAILED: Expected at least 5 deals, got {len(deals)}")
        return False
    
    print(f"✅ SUCCESS: Got {len(deals)} deals")
    
    # Validate each deal structure
    for i, deal in enumerate(deals[:3]):  # Check first 3 deals
        print(f"\nValidating deal {i+1}:")
        
        # Required fields
        required_fields = ["origin", "destination", "airline", "price", "discount", "image", "link"]
        for field in required_fields:
            if field not in deal:
                print(f"❌ FAILED: Missing field '{field}' in deal {i+1}")
                return False
        
        # Validate price is positive number
        if not isinstance(deal["price"], (int, float)) or deal["price"] <= 0:
            print(f"❌ FAILED: Price {deal['price']} is not a positive number")
            return False
        
        # Validate affiliate link
        link_valid, link_msg = validate_affiliate_link(deal["link"], "marker=338014")
        if not link_valid:
            print(f"❌ FAILED: Deal {i+1} affiliate link - {link_msg}")
            return False
        
        # Validate image URL
        img_valid, img_msg = validate_image_url(deal["image"])
        if not img_valid:
            print(f"❌ FAILED: Deal {i+1} image URL - {img_msg}")
            return False
        
        print(f"✅ Deal {i+1} structure valid")
    
    # Test with specific parameters
    data2, success2 = test_endpoint("GET", "/flights/deals", {"origin": "DOH", "limit": 5})
    if not success2:
        return False
    
    deals2 = data2.get("deals", [])
    if len(deals2) != 5:
        print(f"❌ FAILED: Expected exactly 5 deals with limit=5, got {len(deals2)}")
        return False
    
    print("✅ SUCCESS: Flight deals API working correctly")
    return True

def test_flight_search():
    """Test GET /api/flights/search endpoint"""
    print(f"\n{'='*80}")
    print("TESTING FLIGHT SEARCH API")
    print(f"{'='*80}")
    
    # Test flight search
    params = {"origin": "DOH", "destination": "DXB"}
    data, success = test_endpoint("GET", "/flights/search", params)
    if not success:
        return False
    
    # Validate response structure
    if not data.get("success"):
        print("❌ FAILED: Response success is not true")
        return False
    
    if "results" not in data:
        print("❌ FAILED: Missing 'results' field")
        return False
    
    if "bookingLink" not in data:
        print("❌ FAILED: Missing 'bookingLink' field")
        return False
    
    # Validate booking link
    booking_link = data["bookingLink"]
    link_valid, link_msg = validate_affiliate_link(booking_link, "marker=338014")
    if not link_valid:
        print(f"❌ FAILED: Booking link - {link_msg}")
        return False
    
    results = data.get("results", [])
    print(f"✅ SUCCESS: Got {len(results)} search results with valid booking link")
    
    # Validate source field
    source = data.get("source")
    if source not in ["api", "redirect"]:
        print(f"❌ FAILED: Invalid source '{source}', expected 'api' or 'redirect'")
        return False
    
    print(f"✅ SUCCESS: Flight search API working correctly (source: {source})")
    return True

def test_flight_destinations():
    """Test GET /api/flights/destinations endpoint"""
    print(f"\n{'='*80}")
    print("TESTING FLIGHT DESTINATIONS API")
    print(f"{'='*80}")
    
    # Test destinations
    params = {"origin": "DOH"}
    data, success = test_endpoint("GET", "/flights/destinations", params)
    if not success:
        return False
    
    # Validate response structure
    if not data.get("success"):
        print("❌ FAILED: Response success is not true")
        return False
    
    destinations = data.get("destinations", [])
    if not isinstance(destinations, list):
        print("❌ FAILED: destinations is not a list")
        return False
    
    if len(destinations) == 0:
        print("❌ FAILED: No destinations returned")
        return False
    
    print(f"✅ SUCCESS: Got {len(destinations)} destinations")
    
    # Validate each destination structure
    for i, dest in enumerate(destinations[:3]):  # Check first 3 destinations
        print(f"\nValidating destination {i+1}:")
        
        # Required fields
        required_fields = ["city", "country", "code", "image", "price", "link"]
        for field in required_fields:
            if field not in dest:
                print(f"❌ FAILED: Missing field '{field}' in destination {i+1}")
                return False
        
        # Validate price is positive number
        if not isinstance(dest["price"], (int, float)) or dest["price"] <= 0:
            print(f"❌ FAILED: Price {dest['price']} is not a positive number")
            return False
        
        # Validate affiliate link
        link_valid, link_msg = validate_affiliate_link(dest["link"], "marker=338014")
        if not link_valid:
            print(f"❌ FAILED: Destination {i+1} affiliate link - {link_msg}")
            return False
        
        # Validate image URL
        img_valid, img_msg = validate_image_url(dest["image"])
        if not img_valid:
            print(f"❌ FAILED: Destination {i+1} image URL - {img_msg}")
            return False
        
        print(f"✅ Destination {i+1} structure valid")
    
    print("✅ SUCCESS: Flight destinations API working correctly")
    return True

def test_flight_booking_link():
    """Test GET /api/flights/booking-link endpoint"""
    print(f"\n{'='*80}")
    print("TESTING FLIGHT BOOKING LINK API")
    print(f"{'='*80}")
    
    # Test booking link generation
    future_date = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")
    params = {
        "origin": "DOH",
        "destination": "BKK", 
        "depart_date": future_date
    }
    data, success = test_endpoint("GET", "/flights/booking-link", params)
    if not success:
        return False
    
    # Validate response structure
    if not data.get("success"):
        print("❌ FAILED: Response success is not true")
        return False
    
    if "url" not in data:
        print("❌ FAILED: Missing 'url' field")
        return False
    
    # Validate affiliate link
    url = data["url"]
    link_valid, link_msg = validate_affiliate_link(url, "marker=338014")
    if not link_valid:
        print(f"❌ FAILED: Booking link - {link_msg}")
        return False
    
    print(f"✅ SUCCESS: Flight booking link API working correctly")
    print(f"Generated URL: {url}")
    return True

def test_hotel_deals():
    """Test GET /api/hotels/deals endpoint"""
    print(f"\n{'='*80}")
    print("TESTING HOTEL DEALS API")
    print(f"{'='*80}")
    
    # Test hotel deals
    data, success = test_endpoint("GET", "/hotels/deals")
    if not success:
        return False
    
    # Validate response structure
    if not data.get("success"):
        print("❌ FAILED: Response success is not true")
        return False
    
    deals = data.get("deals", [])
    if not isinstance(deals, list):
        print("❌ FAILED: deals is not a list")
        return False
    
    if len(deals) < 4:
        print(f"❌ FAILED: Expected at least 4 deals, got {len(deals)}")
        return False
    
    print(f"✅ SUCCESS: Got {len(deals)} hotel deals")
    
    # Validate each deal structure
    for i, deal in enumerate(deals):
        print(f"\nValidating hotel deal {i+1}:")
        
        # Required fields
        required_fields = ["name", "location", "stars", "price", "originalPrice", "discount", "image", "partner", "link"]
        for field in required_fields:
            if field not in deal:
                print(f"❌ FAILED: Missing field '{field}' in deal {i+1}")
                return False
        
        # Validate price is positive number
        if not isinstance(deal["price"], (int, float)) or deal["price"] <= 0:
            print(f"❌ FAILED: Price {deal['price']} is not a positive number")
            return False
        
        # Validate originalPrice is positive number
        if not isinstance(deal["originalPrice"], (int, float)) or deal["originalPrice"] <= 0:
            print(f"❌ FAILED: Original price {deal['originalPrice']} is not a positive number")
            return False
        
        # Validate image URL
        img_valid, img_msg = validate_image_url(deal["image"])
        if not img_valid:
            print(f"❌ FAILED: Deal {i+1} image URL - {img_msg}")
            return False
        
        # Check affiliate link for Agoda deals
        if deal["partner"] == "Agoda":
            link_valid, link_msg = validate_affiliate_link(deal["link"], "cid=1827032")
            if not link_valid:
                print(f"❌ FAILED: Deal {i+1} Agoda affiliate link - {link_msg}")
                return False
        
        print(f"✅ Hotel deal {i+1} structure valid")
    
    print("✅ SUCCESS: Hotel deals API working correctly")
    return True

def test_hotel_search_link():
    """Test GET /api/hotels/search-link endpoint"""
    print(f"\n{'='*80}")
    print("TESTING HOTEL SEARCH LINK API")
    print(f"{'='*80}")
    
    # Test hotel search link generation
    future_date = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")
    checkout_date = (datetime.now() + timedelta(days=35)).strftime("%Y-%m-%d")
    params = {
        "destination": "Bangkok",
        "check_in": future_date,
        "check_out": checkout_date
    }
    data, success = test_endpoint("GET", "/hotels/search-link", params)
    if not success:
        return False
    
    # Validate response structure
    if not data.get("success"):
        print("❌ FAILED: Response success is not true")
        return False
    
    if "url" not in data:
        print("❌ FAILED: Missing 'url' field")
        return False
    
    # Validate affiliate link
    url = data["url"]
    link_valid, link_msg = validate_affiliate_link(url, "cid=1827032")
    if not link_valid:
        print(f"❌ FAILED: Hotel search link - {link_msg}")
        return False
    
    print(f"✅ SUCCESS: Hotel search link API working correctly")
    print(f"Generated URL: {url}")
    return True

def main():
    """Run all backend API tests"""
    print(f"{'='*80}")
    print("BACKEND API TESTING - FLIGHT & HOTEL COMPARISON PLATFORM")
    print(f"Backend URL: {BACKEND_URL}")
    print(f"{'='*80}")
    
    tests = [
        ("Flight Deals API", test_flight_deals),
        ("Flight Search API", test_flight_search),
        ("Flight Destinations API", test_flight_destinations),
        ("Flight Booking Link API", test_flight_booking_link),
        ("Hotel Deals API", test_hotel_deals),
        ("Hotel Search Link API", test_hotel_search_link),
    ]
    
    results = {}
    
    for test_name, test_func in tests:
        try:
            results[test_name] = test_func()
        except Exception as e:
            print(f"\n❌ FAILED: {test_name} - Exception: {e}")
            results[test_name] = False
    
    # Summary
    print(f"\n{'='*80}")
    print("TEST SUMMARY")
    print(f"{'='*80}")
    
    passed = 0
    total = len(tests)
    
    for test_name, result in results.items():
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name}: {status}")
        if result:
            passed += 1
    
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 ALL TESTS PASSED!")
        return True
    else:
        print("⚠️  SOME TESTS FAILED!")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)