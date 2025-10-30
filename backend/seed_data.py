import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

# Sample data
SAMPLE_VEHICLES = [
    # Cars
    {
        "id": str(uuid.uuid4()),
        "title": "2022 Maruti Suzuki Swift VXI",
        "vehicle_type": "car",
        "condition": "used",
        "make": "Maruti Suzuki",
        "model": "Swift",
        "variant": "VXI",
        "year": 2022,
        "price": 650000,
        "city": "Mumbai",
        "state": "Maharashtra",
        "fuel_type": "petrol",
        "transmission": "manual",
        "kms_driven": 15000,
        "ownership_count": 1,
        "engine_cc": 1197,
        "horsepower": 89,
        "torque": "113 Nm",
        "mileage": "22 km/l",
        "color": "Pearl Arctic White",
        "images": [
            "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800&h=600&fit=crop",
            "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800&h=600&fit=crop"
        ],
        "accident_history": "No accidents reported",
        "service_records": "Regular service maintained at authorized center",
        "registration_year": 2022,
        "seller_id": "demo-seller-1",
        "seller_type": "dealer",
        "views": 245,
        "featured": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "2021 Hyundai i20 Sportz",
        "vehicle_type": "car",
        "condition": "used",
        "make": "Hyundai",
        "model": "i20",
        "variant": "Sportz",
        "year": 2021,
        "price": 875000,
        "city": "Delhi",
        "state": "Delhi",
        "fuel_type": "petrol",
        "transmission": "automatic",
        "kms_driven": 22000,
        "ownership_count": 1,
        "engine_cc": 1197,
        "horsepower": 88,
        "torque": "115 Nm",
        "mileage": "20 km/l",
        "color": "Typhoon Silver",
        "images": [
            "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
            "https://images.unsplash.com/photo-1583267746880-94e54e6d4953?w=800&h=600&fit=crop"
        ],
        "accident_history": "Minor fender bender, fully repaired",
        "service_records": "Complete service history available",
        "registration_year": 2021,
        "seller_id": "demo-seller-1",
        "seller_type": "private",
        "views": 189,
        "featured": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "2023 Tata Nexon EV Prime",
        "vehicle_type": "car",
        "condition": "new",
        "make": "Tata",
        "model": "Nexon EV",
        "variant": "Prime",
        "year": 2023,
        "price": 1599000,
        "city": "Bangalore",
        "state": "Karnataka",
        "fuel_type": "electric",
        "transmission": "automatic",
        "kms_driven": 0,
        "ownership_count": 1,
        "engine_cc": 0,
        "horsepower": 143,
        "torque": "250 Nm",
        "mileage": "437 km range",
        "color": "Intensi-Teal",
        "images": [
            "https://images.unsplash.com/photo-1617469767053-d3b523a0b982?w=800&h=600&fit=crop",
            "https://images.unsplash.com/photo-1611859266238-4b98091d9d9b?w=800&h=600&fit=crop"
        ],
        "seller_id": "demo-seller-1",
        "seller_type": "dealer",
        "views": 567,
        "featured": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "2020 Honda City VX",
        "vehicle_type": "car",
        "condition": "used",
        "make": "Honda",
        "model": "City",
        "variant": "VX",
        "year": 2020,
        "price": 1125000,
        "city": "Pune",
        "state": "Maharashtra",
        "fuel_type": "diesel",
        "transmission": "manual",
        "kms_driven": 35000,
        "ownership_count": 1,
        "engine_cc": 1498,
        "horsepower": 100,
        "torque": "200 Nm",
        "mileage": "24 km/l",
        "color": "Platinum White Pearl",
        "images": [
            "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&h=600&fit=crop"
        ],
        "accident_history": "Clean history, no accidents",
        "service_records": "All services done on time",
        "registration_year": 2020,
        "seller_id": "demo-seller-1",
        "seller_type": "private",
        "views": 321,
        "featured": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "2023 Mahindra XUV700 AX7",
        "vehicle_type": "car",
        "condition": "new",
        "make": "Mahindra",
        "model": "XUV700",
        "variant": "AX7",
        "year": 2023,
        "price": 2199000,
        "city": "Hyderabad",
        "state": "Telangana",
        "fuel_type": "diesel",
        "transmission": "automatic",
        "kms_driven": 0,
        "ownership_count": 1,
        "engine_cc": 2184,
        "horsepower": 185,
        "torque": "420 Nm",
        "mileage": "16 km/l",
        "color": "Dazzling Silver",
        "images": [
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&h=600&fit=crop"
        ],
        "seller_id": "demo-seller-1",
        "seller_type": "dealer",
        "views": 892,
        "featured": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "2021 Kia Seltos HTX",
        "vehicle_type": "car",
        "condition": "used",
        "make": "Kia",
        "model": "Seltos",
        "variant": "HTX",
        "year": 2021,
        "price": 1450000,
        "city": "Chennai",
        "state": "Tamil Nadu",
        "fuel_type": "petrol",
        "transmission": "cvt",
        "kms_driven": 28000,
        "ownership_count": 1,
        "engine_cc": 1497,
        "horsepower": 115,
        "torque": "144 Nm",
        "mileage": "16.5 km/l",
        "color": "Glacier White Pearl",
        "images": [
            "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=600&fit=crop"
        ],
        "accident_history": "No accidents",
        "service_records": "Regular maintenance",
        "registration_year": 2021,
        "seller_id": "demo-seller-1",
        "seller_type": "dealer",
        "views": 445,
        "featured": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    # Bikes
    {
        "id": str(uuid.uuid4()),
        "title": "2022 Royal Enfield Classic 350",
        "vehicle_type": "bike",
        "condition": "used",
        "make": "Royal Enfield",
        "model": "Classic 350",
        "variant": "Signals",
        "year": 2022,
        "price": 185000,
        "city": "Jaipur",
        "state": "Rajasthan",
        "fuel_type": "petrol",
        "transmission": "manual",
        "kms_driven": 8500,
        "ownership_count": 1,
        "engine_cc": 349,
        "horsepower": 20,
        "torque": "27 Nm",
        "mileage": "35 km/l",
        "color": "Chrome Black",
        "images": [
            "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&h=600&fit=crop"
        ],
        "accident_history": "Clean, no accidents",
        "service_records": "All services at authorized center",
        "registration_year": 2022,
        "seller_id": "demo-seller-1",
        "seller_type": "private",
        "views": 278,
        "featured": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "2023 KTM Duke 390",
        "vehicle_type": "bike",
        "condition": "new",
        "make": "KTM",
        "model": "Duke 390",
        "variant": "BS6",
        "year": 2023,
        "price": 295000,
        "city": "Mumbai",
        "state": "Maharashtra",
        "fuel_type": "petrol",
        "transmission": "manual",
        "kms_driven": 0,
        "ownership_count": 1,
        "engine_cc": 373,
        "horsepower": 43,
        "torque": "37 Nm",
        "mileage": "30 km/l",
        "color": "Electric Orange",
        "images": [
            "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&h=600&fit=crop"
        ],
        "seller_id": "demo-seller-1",
        "seller_type": "dealer",
        "views": 534,
        "featured": True,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "2021 Honda CB350 RS",
        "vehicle_type": "bike",
        "condition": "used",
        "make": "Honda",
        "model": "CB350",
        "variant": "RS",
        "year": 2021,
        "price": 175000,
        "city": "Bangalore",
        "state": "Karnataka",
        "fuel_type": "petrol",
        "transmission": "manual",
        "kms_driven": 12000,
        "ownership_count": 1,
        "engine_cc": 348,
        "horsepower": 21,
        "torque": "30 Nm",
        "mileage": "38 km/l",
        "color": "Matte Axis Gray Metallic",
        "images": [
            "https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800&h=600&fit=crop"
        ],
        "accident_history": "No accidents",
        "service_records": "Regular service history",
        "registration_year": 2021,
        "seller_id": "demo-seller-1",
        "seller_type": "private",
        "views": 198,
        "featured": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "2020 Bajaj Pulsar NS200",
        "vehicle_type": "bike",
        "condition": "used",
        "make": "Bajaj",
        "model": "Pulsar NS200",
        "variant": "Standard",
        "year": 2020,
        "price": 125000,
        "city": "Delhi",
        "state": "Delhi",
        "fuel_type": "petrol",
        "transmission": "manual",
        "kms_driven": 18000,
        "ownership_count": 1,
        "engine_cc": 199,
        "horsepower": 24,
        "torque": "18.5 Nm",
        "mileage": "35 km/l",
        "color": "Burnt Red",
        "images": [
            "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&h=600&fit=crop",
            "https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=800&h=600&fit=crop"
        ],
        "accident_history": "Minor scratch, repaired",
        "service_records": "Maintained properly",
        "registration_year": 2020,
        "seller_id": "demo-seller-1",
        "seller_type": "private",
        "views": 156,
        "featured": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
]

async def seed_database():
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print(f"Seeding database: {db_name}")
    
    # Clear existing vehicles
    print("Clearing existing vehicles...")
    await db.vehicles.delete_many({})
    
    # Insert sample vehicles
    print(f"Inserting {len(SAMPLE_VEHICLES)} sample vehicles...")
    result = await db.vehicles.insert_many(SAMPLE_VEHICLES)
    print(f"Inserted {len(result.inserted_ids)} vehicles successfully!")
    
    # Create indexes
    print("Creating indexes...")
    await db.vehicles.create_index("vehicle_type")
    await db.vehicles.create_index("condition")
    await db.vehicles.create_index("make")
    await db.vehicles.create_index("city")
    await db.vehicles.create_index("price")
    await db.vehicles.create_index("featured")
    
    print("Database seeded successfully!")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
