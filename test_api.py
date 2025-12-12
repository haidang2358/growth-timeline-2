#!/usr/bin/env python
"""
Test script to verify album creation and retrieval API endpoints
"""
import requests
import json
import time

BASE_URL = "http://localhost:5000"

def test_create_album():
    """Test POST /api/albums"""
    print("\n=== Testing Album Creation (POST /api/albums) ===")
    payload = {
        "name": "Test Album"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/albums", json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 201:
            print("[OK] Album created successfully!")
            return response.json()['id']
        else:
            print("[FAIL] Failed to create album")
            return None
    except Exception as e:
        print(f"[ERROR] {e}")
        return None

def test_get_album(album_id):
    """Test GET /api/albums/<album_id>"""
    print(f"\n=== Testing Album Retrieval (GET /api/albums/{album_id}) ===")
    
    try:
        response = requests.get(f"{BASE_URL}/api/albums/{album_id}")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            print("[OK] Album retrieved successfully!")
            return True
        else:
            print("[FAIL] Failed to retrieve album")
            return False
    except Exception as e:
        print(f"[ERROR] {e}")
        return False

def test_list_albums():
    """Test GET /api/albums"""
    print("\n=== Testing List Albums (GET /api/albums) ===")
    
    try:
        response = requests.get(f"{BASE_URL}/api/albums")
        print(f"Status Code: {response.status_code}")
        albums = response.json()
        print(f"Total Albums: {len(albums)}")
        if len(albums) > 0:
            print(f"First Album: {json.dumps(albums[0], indent=2)}")
        
        if response.status_code == 200:
            print("[OK] Albums listed successfully!")
            return True
        else:
            print("[FAIL] Failed to list albums")
            return False
    except Exception as e:
        print(f"[ERROR] {e}")
        return False

if __name__ == "__main__":
    print("Starting API Tests...")
    print(f"Base URL: {BASE_URL}")
    
    # Give Flask time to start
    time.sleep(2)
    
    # Test listing albums
    test_list_albums()
    
    # Test creating an album
    album_id = test_create_album()
    
    # Test retrieving the album
    if album_id:
        test_get_album(album_id)
    
    print("\n=== Tests Complete ===")

