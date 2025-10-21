from fastapi import FastAPI, APIRouter, HTTPException, Query, Body
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone
import bcrypt
import jwt
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

# Create the main app
app = FastAPI(title="RideBazaar India API")
api_router = APIRouter(prefix="/api")

# Enums
class VehicleType(str, Enum):
    car = "car"
    bike = "bike"

class VehicleCondition(str, Enum):
    new = "new"
    used = "used"

class FuelType(str, Enum):
    petrol = "petrol"
    diesel = "diesel"
    electric = "electric"
    hybrid = "hybrid"
    cng = "cng"

class TransmissionType(str, Enum):
    manual = "manual"
    automatic = "automatic"
    amt = "amt"
    cvt = "cvt"
    dct = "dct"

class UserRole(str, Enum):
    buyer = "buyer"
    seller = "seller"
    dealer = "dealer"
    admin = "admin"

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    phone: str
    role: UserRole = UserRole.buyer
    city: Optional[str] = None
    state: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str
    role: UserRole = UserRole.buyer
    city: Optional[str] = None
    state: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Vehicle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    vehicle_type: VehicleType
    condition: VehicleCondition
    make: str
    model: str
    variant: Optional[str] = None
    year: int
    price: float  # in INR
    
    # Location
    city: str
    state: str
    
    # Specifications
    fuel_type: FuelType
    transmission: TransmissionType
    kms_driven: Optional[int] = 0
    ownership_count: int = 1
    
    # Engine specs
    engine_cc: Optional[int] = None
    horsepower: Optional[int] = None
    torque: Optional[str] = None
    mileage: Optional[str] = None
    
    # Features
    color: Optional[str] = None
    images: List[str] = []
    video_url: Optional[str] = None
    
    # History (for used vehicles)
    accident_history: Optional[str] = None
    service_records: Optional[str] = None
    registration_year: Optional[int] = None
    
    # Seller info
    seller_id: str
    seller_type: Literal["private", "dealer"] = "private"
    
    # Metadata
    views: int = 0
    featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VehicleCreate(BaseModel):
    title: str
    vehicle_type: VehicleType
    condition: VehicleCondition
    make: str
    model: str
    variant: Optional[str] = None
    year: int
    price: float
    city: str
    state: str
    fuel_type: FuelType
    transmission: TransmissionType
    kms_driven: Optional[int] = 0
    ownership_count: int = 1
    engine_cc: Optional[int] = None
    horsepower: Optional[int] = None
    torque: Optional[str] = None
    mileage: Optional[str] = None
    color: Optional[str] = None
    images: List[str] = []
    video_url: Optional[str] = None
    accident_history: Optional[str] = None
    service_records: Optional[str] = None
    registration_year: Optional[int] = None
    seller_type: Literal["private", "dealer"] = "private"

class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vehicle_id: str
    user_id: str
    booking_type: Literal["test_drive", "inspection"] = "test_drive"
    preferred_date: str
    preferred_time: str
    status: Literal["pending", "confirmed", "completed", "cancelled"] = "pending"
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BookingCreate(BaseModel):
    vehicle_id: str
    booking_type: Literal["test_drive", "inspection"] = "test_drive"
    preferred_date: str
    preferred_time: str
    notes: Optional[str] = None

class Wishlist(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    vehicle_id: str
    added_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Compare(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    vehicle_ids: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    vehicle_id: str
    amount: float  # in INR
    transaction_type: Literal["deposit", "full_payment", "refund"] = "deposit"
    payment_method: str = "razorpay"
    payment_id: Optional[str] = None
    status: Literal["pending", "completed", "failed", "refunded"] = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TransactionCreate(BaseModel):
    vehicle_id: str
    amount: float
    transaction_type: Literal["deposit", "full_payment"] = "deposit"

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {"user_id": user_id, "email": email, "exp": datetime.now(timezone.utc).timestamp() + 86400}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def to_serializable(obj):
    """Convert datetime objects to ISO strings for MongoDB"""
    if isinstance(obj, dict):
        return {k: to_serializable(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [to_serializable(item) for item in obj]
    elif isinstance(obj, datetime):
        return obj.isoformat()
    return obj

def from_db(obj):
    """Convert ISO strings back to datetime objects"""
    if isinstance(obj, dict):
        result = {}
        for k, v in obj.items():
            if k in ['created_at', 'updated_at', 'added_at'] and isinstance(v, str):
                result[k] = datetime.fromisoformat(v)
            else:
                result[k] = from_db(v)
        return result
    elif isinstance(obj, list):
        return [from_db(item) for item in obj]
    return obj

# Auth Routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_dict = user_data.model_dump()
    password = user_dict.pop('password')
    user_obj = User(**user_dict)
    
    doc = user_obj.model_dump()
    doc['password_hash'] = hash_password(password)
    doc = to_serializable(doc)
    
    await db.users.insert_one(doc)
    
    token = create_token(user_obj.id, user_obj.email)
    return {"user": user_obj, "token": token}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user_doc['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user_doc = from_db(user_doc)
    user_doc.pop('password_hash', None)
    user = User(**user_doc)
    
    token = create_token(user.id, user.email)
    return {"user": user, "token": token}

# Vehicle Routes
@api_router.get("/vehicles", response_model=List[Vehicle])
async def get_vehicles(
    vehicle_type: Optional[VehicleType] = None,
    condition: Optional[VehicleCondition] = None,
    make: Optional[str] = None,
    model: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    fuel_type: Optional[FuelType] = None,
    transmission: Optional[TransmissionType] = None,
    city: Optional[str] = None,
    state: Optional[str] = None,
    seller_type: Optional[str] = None,
    min_year: Optional[int] = None,
    max_year: Optional[int] = None,
    sort_by: Optional[str] = "created_at",
    sort_order: Optional[str] = "desc",
    limit: int = Query(50, le=100),
    skip: int = 0
):
    query = {}
    if vehicle_type:
        query['vehicle_type'] = vehicle_type
    if condition:
        query['condition'] = condition
    if make:
        query['make'] = {"$regex": make, "$options": "i"}
    if model:
        query['model'] = {"$regex": model, "$options": "i"}
    if min_price or max_price:
        query['price'] = {}
        if min_price:
            query['price']['$gte'] = min_price
        if max_price:
            query['price']['$lte'] = max_price
    if fuel_type:
        query['fuel_type'] = fuel_type
    if transmission:
        query['transmission'] = transmission
    if city:
        query['city'] = {"$regex": city, "$options": "i"}
    if state:
        query['state'] = {"$regex": state, "$options": "i"}
    if seller_type:
        query['seller_type'] = seller_type
    if min_year or max_year:
        query['year'] = {}
        if min_year:
            query['year']['$gte'] = min_year
        if max_year:
            query['year']['$lte'] = max_year
    
    sort_direction = -1 if sort_order == "desc" else 1
    
    vehicles = await db.vehicles.find(query, {"_id": 0}).sort(sort_by, sort_direction).skip(skip).limit(limit).to_list(limit)
    vehicles = [from_db(v) for v in vehicles]
    return vehicles

@api_router.get("/vehicles/{vehicle_id}", response_model=Vehicle)
async def get_vehicle(vehicle_id: str):
    vehicle = await db.vehicles.find_one({"id": vehicle_id}, {"_id": 0})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    # Increment view count
    await db.vehicles.update_one({"id": vehicle_id}, {"$inc": {"views": 1}})
    
    vehicle = from_db(vehicle)
    return Vehicle(**vehicle)

@api_router.post("/vehicles", response_model=Vehicle)
async def create_vehicle(vehicle_data: VehicleCreate, user_id: str = Query(...)):
    vehicle_dict = vehicle_data.model_dump()
    vehicle_dict['seller_id'] = user_id
    vehicle_obj = Vehicle(**vehicle_dict)
    
    doc = to_serializable(vehicle_obj.model_dump())
    await db.vehicles.insert_one(doc)
    
    return vehicle_obj

@api_router.get("/vehicles/featured/list", response_model=List[Vehicle])
async def get_featured_vehicles(limit: int = 6):
    vehicles = await db.vehicles.find({"featured": True}, {"_id": 0}).limit(limit).to_list(limit)
    vehicles = [from_db(v) for v in vehicles]
    return vehicles

@api_router.get("/search/makes")
async def get_makes(vehicle_type: Optional[VehicleType] = None):
    query = {}
    if vehicle_type:
        query['vehicle_type'] = vehicle_type
    
    makes = await db.vehicles.distinct("make", query)
    return {"makes": sorted(makes)}

@api_router.get("/search/models")
async def get_models(make: str, vehicle_type: Optional[VehicleType] = None):
    query = {"make": {"$regex": f"^{make}$", "$options": "i"}}
    if vehicle_type:
        query['vehicle_type'] = vehicle_type
    
    models = await db.vehicles.distinct("model", query)
    return {"models": sorted(models)}

@api_router.get("/search/cities")
async def get_cities():
    cities = await db.vehicles.distinct("city")
    return {"cities": sorted(cities)}

# Booking Routes
@api_router.post("/bookings", response_model=Booking)
async def create_booking(booking_data: BookingCreate, user_id: str = Query(...)):
    booking_dict = booking_data.model_dump()
    booking_dict['user_id'] = user_id
    booking_obj = Booking(**booking_dict)
    
    doc = to_serializable(booking_obj.model_dump())
    await db.bookings.insert_one(doc)
    
    return booking_obj

@api_router.get("/bookings", response_model=List[Booking])
async def get_bookings(user_id: str = Query(...)):
    bookings = await db.bookings.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    bookings = [from_db(b) for b in bookings]
    return bookings

# Wishlist Routes
@api_router.post("/wishlist")
async def add_to_wishlist(vehicle_id: str = Body(..., embed=True), user_id: str = Query(...)):
    # Check if already in wishlist
    existing = await db.wishlist.find_one({"user_id": user_id, "vehicle_id": vehicle_id}, {"_id": 0})
    if existing:
        return {"message": "Already in wishlist"}
    
    wishlist_obj = Wishlist(user_id=user_id, vehicle_id=vehicle_id)
    doc = to_serializable(wishlist_obj.model_dump())
    await db.wishlist.insert_one(doc)
    
    return {"message": "Added to wishlist"}

@api_router.delete("/wishlist/{vehicle_id}")
async def remove_from_wishlist(vehicle_id: str, user_id: str = Query(...)):
    result = await db.wishlist.delete_one({"user_id": user_id, "vehicle_id": vehicle_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not in wishlist")
    return {"message": "Removed from wishlist"}

@api_router.get("/wishlist", response_model=List[str])
async def get_wishlist(user_id: str = Query(...)):
    items = await db.wishlist.find({"user_id": user_id}, {"_id": 0, "vehicle_id": 1}).to_list(100)
    return [item['vehicle_id'] for item in items]

# Compare Routes
@api_router.post("/compare")
async def add_to_compare(vehicle_id: str = Body(..., embed=True), user_id: str = Query(...)):
    compare = await db.compare.find_one({"user_id": user_id}, {"_id": 0})
    
    if compare:
        vehicle_ids = compare.get('vehicle_ids', [])
        if vehicle_id in vehicle_ids:
            return {"message": "Already in compare list"}
        if len(vehicle_ids) >= 4:
            raise HTTPException(status_code=400, detail="Cannot compare more than 4 vehicles")
        
        vehicle_ids.append(vehicle_id)
        await db.compare.update_one({"user_id": user_id}, {"$set": {"vehicle_ids": vehicle_ids}})
    else:
        compare_obj = Compare(user_id=user_id, vehicle_ids=[vehicle_id])
        doc = to_serializable(compare_obj.model_dump())
        await db.compare.insert_one(doc)
    
    return {"message": "Added to compare"}

@api_router.delete("/compare/{vehicle_id}")
async def remove_from_compare(vehicle_id: str, user_id: str = Query(...)):
    compare = await db.compare.find_one({"user_id": user_id}, {"_id": 0})
    if not compare:
        raise HTTPException(status_code=404, detail="Compare list not found")
    
    vehicle_ids = compare.get('vehicle_ids', [])
    if vehicle_id not in vehicle_ids:
        raise HTTPException(status_code=404, detail="Vehicle not in compare list")
    
    vehicle_ids.remove(vehicle_id)
    await db.compare.update_one({"user_id": user_id}, {"$set": {"vehicle_ids": vehicle_ids}})
    
    return {"message": "Removed from compare"}

@api_router.get("/compare", response_model=List[str])
async def get_compare_list(user_id: str = Query(...)):
    compare = await db.compare.find_one({"user_id": user_id}, {"_id": 0})
    if not compare:
        return []
    return compare.get('vehicle_ids', [])

# Transaction Routes (Mock Razorpay)
@api_router.post("/transactions", response_model=Transaction)
async def create_transaction(transaction_data: TransactionCreate, user_id: str = Query(...)):
    transaction_dict = transaction_data.model_dump()
    transaction_dict['user_id'] = user_id
    transaction_dict['payment_id'] = f"mock_razorpay_{uuid.uuid4().hex[:12]}"
    transaction_dict['status'] = "completed"  # Mock success
    
    transaction_obj = Transaction(**transaction_dict)
    doc = to_serializable(transaction_obj.model_dump())
    await db.transactions.insert_one(doc)
    
    return transaction_obj

@api_router.get("/transactions", response_model=List[Transaction])
async def get_transactions(user_id: str = Query(...)):
    transactions = await db.transactions.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    transactions = [from_db(t) for t in transactions]
    return transactions

# User Routes
@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user_doc = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_doc = from_db(user_doc)
    user_doc.pop('password_hash', None)
    return User(**user_doc)

# Seller Dashboard Routes
@api_router.get("/seller/vehicles", response_model=List[Vehicle])
async def get_seller_vehicles(user_id: str = Query(...)):
    vehicles = await db.vehicles.find({"seller_id": user_id}, {"_id": 0}).to_list(100)
    vehicles = [from_db(v) for v in vehicles]
    return vehicles

@api_router.get("/seller/stats")
async def get_seller_stats(user_id: str = Query(...)):
    total_listings = await db.vehicles.count_documents({"seller_id": user_id})
    total_views = await db.vehicles.aggregate([
        {"$match": {"seller_id": user_id}},
        {"$group": {"_id": None, "total": {"$sum": "$views"}}}
    ]).to_list(1)
    
    total_bookings = await db.bookings.count_documents({
        "vehicle_id": {"$in": [v['id'] for v in await db.vehicles.find({"seller_id": user_id}, {"id": 1, "_id": 0}).to_list(100)]}
    })
    
    return {
        "total_listings": total_listings,
        "total_views": total_views[0]['total'] if total_views else 0,
        "total_bookings": total_bookings
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()