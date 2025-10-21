import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { wishlistAPI, compareAPI, bookingAPI, transactionAPI, vehicleAPI } from '../api/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { VehicleCard } from '../components/VehicleCard';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { formatINR } from '../utils/formatCurrency';
import { Heart, GitCompare, Calendar, CreditCard, User, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export const AccountPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'profile');
  const [wishlistVehicles, setWishlistVehicles] = useState([]);
  const [compareVehicles, setCompareVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    loadAccountData();
  }, [isAuthenticated]);

  const loadAccountData = async () => {
    try {
      setLoading(true);
      const [wishlistRes, compareRes, bookingsRes, transactionsRes] = await Promise.all([
        wishlistAPI.getWishlist(user.id),
        compareAPI.getCompare(user.id),
        bookingAPI.getBookings(user.id),
        transactionAPI.getTransactions(user.id)
      ]);

      // Load wishlist vehicles
      if (wishlistRes.data.length > 0) {
        const vehiclePromises = wishlistRes.data.map(id => vehicleAPI.getVehicle(id).catch(() => null));
        const vehicles = await Promise.all(vehiclePromises);
        setWishlistVehicles(vehicles.filter(v => v).map(v => v.data));
      }

      // Load compare vehicles
      if (compareRes.data.length > 0) {
        const vehiclePromises = compareRes.data.map(id => vehicleAPI.getVehicle(id).catch(() => null));
        const vehicles = await Promise.all(vehiclePromises);
        setCompareVehicles(vehicles.filter(v => v).map(v => v.data));
      }

      setBookings(bookingsRes.data);
      setTransactions(transactionsRes.data);
    } catch (error) {
      toast.error('Failed to load account data');
    } finally {
      setLoading(false);
    }
  };

  const handleWishlistChange = () => {
    loadAccountData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8" data-testid="account-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold mb-8">My Account</h1>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="profile" data-testid="tab-profile">
              <User className="h-4 w-4 mr-2" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="wishlist" data-testid="tab-wishlist">
              <Heart className="h-4 w-4 mr-2" />
              Wishlist ({wishlistVehicles.length})
            </TabsTrigger>
            <TabsTrigger value="compare" data-testid="tab-compare">
              <GitCompare className="h-4 w-4 mr-2" />
              Compare ({compareVehicles.length})
            </TabsTrigger>
            <TabsTrigger value="bookings" data-testid="tab-bookings">
              <Calendar className="h-4 w-4 mr-2" />
              Bookings ({bookings.length})
            </TabsTrigger>
            <TabsTrigger value="transactions" data-testid="tab-transactions">
              <CreditCard className="h-4 w-4 mr-2" />
              Transactions ({transactions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium" data-testid="profile-name">{user.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium" data-testid="profile-email">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-medium" data-testid="profile-phone">{user.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="font-medium capitalize" data-testid="profile-role">{user.role}</p>
                  </div>
                  {user.city && (
                    <div>
                      <p className="text-sm text-gray-500">City</p>
                      <p className="font-medium">{user.city}</p>
                    </div>
                  )}
                  {user.state && (
                    <div>
                      <p className="text-sm text-gray-500">State</p>
                      <p className="font-medium">{user.state}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="wishlist">
            {wishlistVehicles.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Heart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">Your wishlist is empty</p>
                  <Button onClick={() => navigate('/search')} className="mt-4" data-testid="browse-vehicles-btn">
                    Browse Vehicles
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="wishlist-grid">
                {wishlistVehicles.map(vehicle => (
                  <VehicleCard 
                    key={vehicle.id} 
                    vehicle={vehicle} 
                    isWishlisted={true}
                    onWishlistChange={handleWishlistChange}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="compare">
            {compareVehicles.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <GitCompare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">No vehicles to compare</p>
                  <Button onClick={() => navigate('/search')} className="mt-4" data-testid="browse-vehicles-btn">
                    Browse Vehicles
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="compare-grid">
                {compareVehicles.map(vehicle => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bookings">
            {bookings.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">No bookings yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4" data-testid="bookings-list">
                {bookings.map(booking => (
                  <Card key={booking.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium mb-2">Test Drive Booking</p>
                          <p className="text-sm text-gray-600">Date: {booking.preferred_date}</p>
                          <p className="text-sm text-gray-600">Time: {booking.preferred_time}</p>
                          {booking.notes && (
                            <p className="text-sm text-gray-600 mt-2">Notes: {booking.notes}</p>
                          )}
                        </div>
                        <Badge className={`${
                          booking.status === 'confirmed' ? 'bg-green-500' :
                          booking.status === 'pending' ? 'bg-yellow-500' :
                          booking.status === 'completed' ? 'bg-blue-500' :
                          'bg-red-500'
                        }`}>
                          {booking.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="transactions">
            {transactions.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">No transactions yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4" data-testid="transactions-list">
                {transactions.map(transaction => (
                  <Card key={transaction.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium mb-2">{formatINR(transaction.amount)}</p>
                          <p className="text-sm text-gray-600 capitalize">Type: {transaction.transaction_type}</p>
                          <p className="text-sm text-gray-600">Payment ID: {transaction.payment_id}</p>
                          <p className="text-sm text-gray-600">Method: {transaction.payment_method}</p>
                        </div>
                        <Badge className={`${
                          transaction.status === 'completed' ? 'bg-green-500' :
                          transaction.status === 'pending' ? 'bg-yellow-500' :
                          transaction.status === 'failed' ? 'bg-red-500' :
                          'bg-gray-500'
                        }`}>
                          {transaction.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
