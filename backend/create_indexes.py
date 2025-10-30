"""
MongoDB Index Creation Script
Creates indexes on frequently queried fields for better performance
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def create_indexes():
    # Connect to MongoDB
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    print("Creating indexes for better performance...")
    
    # Vehicles collection indexes
    print("\n📊 Creating indexes for vehicles collection...")
    
    # Single field indexes
    await db.vehicles.create_index("vehicle_type")
    print("✅ Created index on: vehicle_type")
    
    await db.vehicles.create_index("condition")
    print("✅ Created index on: condition")
    
    await db.vehicles.create_index("make")
    print("✅ Created index on: make")
    
    await db.vehicles.create_index("model")
    print("✅ Created index on: model")
    
    await db.vehicles.create_index("city")
    print("✅ Created index on: city")
    
    await db.vehicles.create_index("price")
    print("✅ Created index on: price")
    
    await db.vehicles.create_index("year")
    print("✅ Created index on: year")
    
    await db.vehicles.create_index("seller_id")
    print("✅ Created index on: seller_id")
    
    await db.vehicles.create_index("created_at")
    print("✅ Created index on: created_at")
    
    # Compound indexes for common queries
    await db.vehicles.create_index([("vehicle_type", 1), ("condition", 1)])
    print("✅ Created compound index on: vehicle_type + condition")
    
    await db.vehicles.create_index([("vehicle_type", 1), ("price", 1)])
    print("✅ Created compound index on: vehicle_type + price")
    
    await db.vehicles.create_index([("city", 1), ("price", 1)])
    print("✅ Created compound index on: city + price")
    
    await db.vehicles.create_index([("make", 1), ("model", 1)])
    print("✅ Created compound index on: make + model")
    
    # Text index for search functionality
    await db.vehicles.create_index([
        ("title", "text"),
        ("make", "text"),
        ("model", "text"),
        ("city", "text")
    ])
    print("✅ Created text index for search: title, make, model, city")
    
    # Users collection indexes
    print("\n👤 Creating indexes for users collection...")
    await db.users.create_index("email", unique=True)
    print("✅ Created unique index on: email")
    
    await db.users.create_index("id", unique=True)
    print("✅ Created unique index on: id")
    
    # Bookings collection indexes
    print("\n📅 Creating indexes for bookings collection...")
    await db.bookings.create_index("user_id")
    print("✅ Created index on: user_id")
    
    await db.bookings.create_index("vehicle_id")
    print("✅ Created index on: vehicle_id")
    
    await db.bookings.create_index("booking_date")
    print("✅ Created index on: booking_date")
    
    # Wishlist collection indexes
    print("\n❤️ Creating indexes for wishlist collection...")
    await db.wishlist.create_index([("user_id", 1), ("vehicle_id", 1)], unique=True)
    print("✅ Created unique compound index on: user_id + vehicle_id")
    
    # Compare collection indexes
    print("\n🔍 Creating indexes for compare collection...")
    await db.compare.create_index([("user_id", 1), ("vehicle_id", 1)], unique=True)
    print("✅ Created unique compound index on: user_id + vehicle_id")
    
    # Transactions collection indexes
    print("\n💰 Creating indexes for transactions collection...")
    await db.transactions.create_index("user_id")
    print("✅ Created index on: user_id")
    
    await db.transactions.create_index("vehicle_id")
    print("✅ Created index on: vehicle_id")
    
    await db.transactions.create_index("created_at")
    print("✅ Created index on: created_at")
    
    print("\n✨ All indexes created successfully!")
    
    # List all indexes
    print("\n📋 Current indexes:")
    for collection_name in ['vehicles', 'users', 'bookings', 'wishlist', 'compare', 'transactions']:
        indexes = await db[collection_name].index_information()
        print(f"\n{collection_name}:")
        for idx_name, idx_info in indexes.items():
            print(f"  - {idx_name}: {idx_info.get('key', [])}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(create_indexes())
