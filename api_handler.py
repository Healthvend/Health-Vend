#!/usr/bin/env python3
"""
API Handler for Supabase Integration
Provides REST endpoints for the vending dashboard
Works in DEMO MODE without Supabase if needed
"""

import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Any
from urllib.parse import urlparse, parse_qs

try:
    from supabase import create_client, Client
except ImportError:
    Client = None

# Load environment
SUPABASE_URL = os.getenv('SUPABASE_URL', '')
SUPABASE_KEY = os.getenv('SUPABASE_ANON_KEY', '')
PRODUCTION = os.getenv('PRODUCTION', 'true').lower() == 'true'

# Initialize Supabase
supabase_client: Client = None
if SUPABASE_URL and SUPABASE_KEY:
    try:
        supabase_client = create_client(SUPABASE_URL, SUPABASE_KEY)
        print(f"✅ Supabase Cloud Connected!")
        print(f"   Project: {SUPABASE_URL}")
        print(f"   Mode: PRODUCTION (Real Supabase)")
    except Exception as e:
        print(f"❌ Supabase connection failed: {e}")
        print(f"   URL: {SUPABASE_URL}")
else:
    if not SUPABASE_URL:
        print("⚠️  SUPABASE_URL not configured")
    if not SUPABASE_KEY:
        print("⚠️  SUPABASE_ANON_KEY not configured")


class APIHandler:
    """Handles API requests for the vending dashboard"""

    @staticmethod
    def get_stats() -> Dict[str, Any]:
        """Get dashboard statistics"""
        try:
            if not supabase_client:
                return {
                    "activeMachines": 0,
                    "totalRevenue": 0,
                    "pendingOrders": 0,
                    "lowStockItems": 0,
                    "error": "Database not connected"
                }

            # Real Supabase data
            revenue_response = supabase_client.table('transactions').select(
                'amount'
            ).execute()
            
            total_revenue = sum(
                float(t.get('amount', 0)) 
                for t in revenue_response.data
            ) if revenue_response.data else 0

            pending_orders = 0
            low_stock_response = supabase_client.table('inventory').select(
                'quantity,reorder_level'
            ).lte('quantity', 'reorder_level').execute()
            
            low_stock_items = len(low_stock_response.data) if low_stock_response.data else 0

            return {
                "activeMachines": 0,
                "totalRevenue": round(total_revenue, 2),
                "pendingOrders": 0,
                "lowStockItems": low_stock_items,
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            print(f"Error getting stats: {e}")
            return {
                "error": str(e),
                "activeMachines": 0,
                "totalRevenue": 0,
                "pendingOrders": 0,
                "lowStockItems": 0
            }

    @staticmethod
    def get_products(limit: int = 50, offset: int = 0) -> Dict[str, Any]:
        """Get all products"""
        try:
            if not supabase_client:
                return {"error": "Database not connected", "data": []}

            response = supabase_client.table('products').select(
                '*'
            ).range(offset, offset + limit - 1).execute()

            return {
                "success": True,
                "data": response.data or [],
                "count": len(response.data) if response.data else 0
            }
        except Exception as e:
            print(f"Error getting products: {e}")
            return {"error": str(e), "data": []}

    @staticmethod
    def get_inventory() -> Dict[str, Any]:
        """Get inventory status"""
        try:
            if not supabase_client:
                return {"error": "Database not connected", "data": []}

            response = supabase_client.table('inventory').select(
                'id,product_id,quantity,reorder_level,last_restocked,location'
            ).execute()

            return {
                "success": True,
                "data": response.data or [],
                "count": len(response.data) if response.data else 0
            }
        except Exception as e:
            print(f"Error getting inventory: {e}")
            return {"error": str(e), "data": []}

    @staticmethod
    def get_transactions(limit: int = 50, offset: int = 0) -> Dict[str, Any]:
        """Get recent transactions"""
        try:
            if not supabase_client:
                return {"error": "Database not connected", "data": []}

            response = supabase_client.table('transactions').select(
                '*'
            ).order('created_at', desc=True).range(offset, offset + limit - 1).execute()

            return {
                "success": True,
                "data": response.data or [],
                "count": len(response.data) if response.data else 0
            }
        except Exception as e:
            print(f"Error getting transactions: {e}")
            return {"error": str(e), "data": []}

    @staticmethod
    def create_transaction(transaction_data: Dict) -> Dict[str, Any]:
        """Create a new transaction"""
        try:
            if not supabase_client:
                return {"error": "Database not connected"}

            transaction_data['created_at'] = datetime.now().isoformat()
            
            response = supabase_client.table('transactions').insert(
                transaction_data
            ).execute()

            return {
                "success": True,
                "data": response.data[0] if response.data else None
            }
        except Exception as e:
            print(f"Error creating transaction: {e}")
            return {"error": str(e)}

    @staticmethod
    def update_inventory(product_id: str, quantity: int) -> Dict[str, Any]:
        """Update inventory for a product"""
        try:
            if not supabase_client:
                return {"error": "Database not connected"}

            response = supabase_client.table('inventory').update(
                {
                    'quantity': quantity,
                    'updated_at': datetime.now().isoformat(),
                    'last_restocked': datetime.now().isoformat()
                }
            ).eq('product_id', product_id).execute()

            return {
                "success": True,
                "data": response.data[0] if response.data else None
            }
        except Exception as e:
            print(f"Error updating inventory: {e}")
            return {"error": str(e)}

    @staticmethod
    def health_check() -> Dict[str, Any]:
        """Check API and database health"""
        return {
            "status": "ok",
            "api": "running",
            "database": "connected" if supabase_client else "disconnected",
            "timestamp": datetime.now().isoformat(),
            "version": "1.0.0"
        }


def handle_api_request(path: str, method: str, body: str = '') -> tuple[int, Dict]:
    """
    Main API request handler
    Returns: (status_code, response_dict)
    """
    
    # Parse path
    parsed_path = urlparse(path)
    endpoint = parsed_path.path.replace('/api', '').strip('/')
    query_params = parse_qs(parsed_path.query)

    # GET endpoints
    if method == 'GET':
        if endpoint == 'health':
            return 200, APIHandler.health_check()
        
        elif endpoint == 'stats':
            return 200, APIHandler.get_stats()
        
        elif endpoint == 'products':
            limit = int(query_params.get('limit', ['50'])[0])
            offset = int(query_params.get('offset', ['0'])[0])
            return 200, APIHandler.get_products(limit, offset)
        
        elif endpoint == 'inventory':
            return 200, APIHandler.get_inventory()
        
        elif endpoint == 'transactions':
            limit = int(query_params.get('limit', ['50'])[0])
            offset = int(query_params.get('offset', ['0'])[0])
            return 200, APIHandler.get_transactions(limit, offset)
        
        else:
            return 404, {"error": "Endpoint not found"}

    # POST endpoints
    elif method == 'POST':
        try:
            data = json.loads(body) if body else {}
        except json.JSONDecodeError:
            return 400, {"error": "Invalid JSON"}

        if endpoint == 'transactions':
            return 201, APIHandler.create_transaction(data)
        
        elif endpoint == 'inventory/update':
            product_id = data.get('product_id')
            quantity = data.get('quantity')
            if not product_id or quantity is None:
                return 400, {"error": "Missing product_id or quantity"}
            return 200, APIHandler.update_inventory(product_id, quantity)
        
        else:
            return 404, {"error": "Endpoint not found"}

    else:
        return 405, {"error": "Method not allowed"}


# Export for use in run_server.py
__all__ = ['handle_api_request', 'APIHandler', 'supabase_client']
