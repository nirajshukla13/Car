# RideBazaar India - Complete Setup Guide

## Quick Start (Already Running!)

The application is already deployed and running at:
- **Frontend**: https://wheels-market-9.preview.emergentagent.com
- **Backend API**: https://wheels-market-9.preview.emergentagent.com/api
- **API Docs**: https://wheels-market-9.preview.emergentagent.com/docs

## Sample Accounts for Testing

### Buyer Account
```
Email: buyer@test.com
Password: buyer123
```

### Seller Account
```
Email: seller@test.com
Password: seller123
```

To create a new account, simply register through the UI at `/auth`

## Testing the Application

### 1. Browse Vehicles
- Visit the home page
- Click on category cards (Cars, Bikes, New, Used)
- Use the search bar
- Browse featured deals

### 2. Search & Filter
- Navigate to `/search` or click "Cars" in navbar
- Use the filter sidebar:
  - Select vehicle type, condition, make, model
  - Adjust price range slider (₹0 - ₹1,00,00,000)
  - Filter by fuel type, transmission, city
  - Filter by year range and seller type
- Sort results by price, year, or date
- Toggle between grid and list view

### 3. Vehicle Details
- Click on any vehicle card
- View specifications, history, and images
- Use the EMI calculator:
  - Adjust loan amount slider
  - Change interest rate (5% - 15%)
  - Select loan tenure (12-84 months)
  - See calculated monthly EMI in INR
- Add to wishlist or compare
- Schedule a test drive
- Reserve with deposit (mock Razorpay)

### 4. Authentication
- Go to `/auth`
- Register as:
  - **Buyer**: Browse and purchase vehicles
  - **Seller**: List and manage vehicles
  - **Dealer**: Professional seller account
- Login with existing account

### 5. User Account
- Navigate to `/account` after login
- View profile information
- Manage wishlist (add/remove vehicles)
- Compare vehicles (up to 4)
- View booking history
- Check transaction history

### 6. Seller Dashboard (Seller/Dealer accounts only)
- Navigate to `/seller/dashboard`
- View statistics:
  - Total listings
  - Total views
  - Total bookings
- Add new vehicle:
  - Fill in all details (title, make, model, price, etc.)
  - Add multiple image URLs
  - Set location and specifications
- View all your listings

## API Testing

### Using cURL

#### 1. Register a new user:
```bash
curl -X POST "https://wheels-market-9.preview.emergentagent.com/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "name": "Test User",
    "phone": "+91 98765 43210",
    "role": "buyer",
    "city": "Mumbai",
    "state": "Maharashtra"
  }'
```

#### 2. Login:
```bash
curl -X POST "https://wheels-market-9.preview.emergentagent.com/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123"
  }'
```

#### 3. Get vehicles:
```bash
curl "https://wheels-market-9.preview.emergentagent.com/api/vehicles?vehicle_type=car&limit=10"
```

#### 4. Get vehicle details:
```bash
curl "https://wheels-market-9.preview.emergentagent.com/api/vehicles/{vehicle_id}"
```

#### 5. Search filters:
```bash
# Get all makes
curl "https://wheels-market-9.preview.emergentagent.com/api/search/makes"

# Get models for a make
curl "https://wheels-market-9.preview.emergentagent.com/api/search/models?make=Maruti%20Suzuki"

# Get cities
curl "https://wheels-market-9.preview.emergentagent.com/api/search/cities"
```

## Database Management

### Viewing Data
Connect to MongoDB:
```bash
mongosh mongodb://localhost:27017/ridebazaar_india
```

Useful commands:
```javascript
// View all vehicles
db.vehicles.find().pretty()

// Count vehicles by type
db.vehicles.aggregate([
  { $group: { _id: "$vehicle_type", count: { $sum: 1 } } }
])

// View featured vehicles
db.vehicles.find({ featured: true }).pretty()

// View users
db.users.find({}, { password_hash: 0 }).pretty()

// View bookings
db.bookings.find().pretty()
```

### Re-seeding Database
If you need to reset the data:
```bash
cd /app/backend
python seed_data.py
```

This will:
1. Clear existing vehicles
2. Insert 10 sample vehicles (6 cars + 4 bikes)
3. Create database indexes

## Service Management

### Check Status
```bash
sudo supervisorctl status
```

### Restart Services
```bash
# Restart backend
sudo supervisorctl restart backend

# Restart frontend
sudo supervisorctl restart frontend

# Restart all
sudo supervisorctl restart all
```

### View Logs
```bash
# Backend logs
tail -f /var/log/supervisor/backend.*.log

# Frontend logs
tail -f /var/log/supervisor/frontend.*.log
```

## Environment Variables

### Backend (.env)
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="ridebazaar_india"
CORS_ORIGINS="*"
JWT_SECRET="ridebazaar-secret-key-change-in-production"
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=https://wheels-market-9.preview.emergentagent.com
WDS_SOCKET_PORT=443
```

## Common Issues & Solutions

### Issue: Backend not starting
**Solution**:
```bash
# Check logs
tail -n 50 /var/log/supervisor/backend.err.log

# Verify MongoDB is running
sudo supervisorctl status mongodb

# Restart backend
sudo supervisorctl restart backend
```

### Issue: Frontend not loading
**Solution**:
```bash
# Check if services are running
sudo supervisorctl status

# Check frontend logs
tail -n 50 /var/log/supervisor/frontend.*.log

# Restart frontend
sudo supervisorctl restart frontend
```

### Issue: API calls failing
**Solution**:
- Check REACT_APP_BACKEND_URL in frontend/.env
- Verify backend is running on port 8001
- Check CORS settings in backend/.env

## Testing Checklist

- [ ] Home page loads with hero section
- [ ] Featured vehicles display correctly
- [ ] Search page with filters works
- [ ] Vehicle cards show correct information
- [ ] Vehicle detail page loads
- [ ] EMI calculator updates dynamically
- [ ] User registration works
- [ ] User login works
- [ ] Wishlist functionality (add/remove)
- [ ] Compare functionality (add/remove, max 4)
- [ ] Test drive booking works
- [ ] Mock payment flow works
- [ ] Seller dashboard accessible for sellers
- [ ] Add vehicle form works
- [ ] All prices display in INR format
- [ ] Mobile responsive design

## Performance Notes

The application includes:
- 10 seeded vehicles with images
- Async MongoDB queries for better performance
- Efficient React rendering with proper keys
- Lazy loading support for images
- Optimized bundle size

## Security Notes

- Passwords are hashed with bcrypt
- JWT tokens expire after 24 hours
- All API inputs are validated with Pydantic
- CORS is configured for security
- Sensitive data is stored in .env files

## Next Steps

To extend the application:
1. Add real Razorpay integration with actual keys
2. Implement Socket.io for real-time chat
3. Add admin panel for moderation
4. Integrate actual vehicle history API
5. Add SMS/Email notifications
6. Implement image upload to S3
7. Add advanced analytics
8. Create mobile app version

## Support

For issues or questions:
1. Check the logs first
2. Verify all services are running
3. Ensure environment variables are correct
4. Review the API documentation at `/docs`

---

**Built with FastAPI + React + MongoDB**
