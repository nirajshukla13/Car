import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { wishlistAPI, compareAPI, bookingAPI, transactionAPI, vehicleAPI } from '../api/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { VehicleCard } from '../components/VehicleCard';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { formatINR } from '../utils/formatCurrency';
import { Heart, GitCompare, Calendar, CreditCard, User, Loader2, Mail, Phone, MapPin, Shield, LogOut } from 'lucide-react';
import { toast } from 'sonner';

export const AccountPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'profile');
  const [wishlistVehicles, setWishlistVehicles] = useState([]);
  const [compareVehicles, setCompareVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait for auth to finish loading before checking authentication
    if (authLoading) return;
    
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    loadAccountData();
  }, [isAuthenticated, authLoading]);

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

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your account...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50" data-testid="account-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section with User Avatar */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-6">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full border-4 border-white"></div>
                </div>
                
                {/* User Info */}
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{user.name}</h1>
                  <div className="flex items-center gap-4 text-gray-600">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      <span className="text-sm">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      <span className="text-sm">{user.phone}</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <Badge className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white border-0">
                      <Shield className="h-3 w-3 mr-1" />
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Account
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Logout Button */}
              <Button 
                variant="outline" 
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  navigate('/');
                  toast.success('Logged out successfully');
                }}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{wishlistVehicles.length}</div>
                <div className="text-sm text-gray-600">Wishlist</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-cyan-600">{compareVehicles.length}</div>
                <div className="text-sm text-gray-600">Comparing</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{bookings.length}</div>
                <div className="text-sm text-gray-600">Bookings</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{transactions.length}</div>
                <div className="text-sm text-gray-600">Transactions</div>
              </div>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white shadow-sm border mb-6 p-1 h-auto">
            <TabsTrigger value="profile" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white" data-testid="tab-profile">
              <User className="h-4 w-4 mr-2" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white" data-testid="tab-wishlist">
              <Heart className="h-4 w-4 mr-2" />
              Wishlist
              <Badge className="ml-2 bg-red-100 text-red-600 border-0">{wishlistVehicles.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="compare" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white" data-testid="tab-compare">
              <GitCompare className="h-4 w-4 mr-2" />
              Compare
              <Badge className="ml-2 bg-cyan-100 text-cyan-600 border-0">{compareVehicles.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="bookings" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white" data-testid="tab-bookings">
              <Calendar className="h-4 w-4 mr-2" />
              Bookings
              <Badge className="ml-2 bg-orange-100 text-orange-600 border-0">{bookings.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="transactions" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 data-[state=active]:text-white" data-testid="tab-transactions">
              <CreditCard className="h-4 w-4 mr-2" />
              Transactions
              <Badge className="ml-2 bg-green-100 text-green-600 border-0">{transactions.length}</Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
                <CardTitle className="text-2xl">Profile Information</CardTitle>
                <CardDescription>Your personal details and account information</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="h-4 w-4 text-blue-600" />
                      <p className="text-sm font-medium text-gray-500">Full Name</p>
                    </div>
                    <p className="text-lg font-semibold text-gray-900" data-testid="profile-name">{user.name}</p>
                  </div>
                  
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Mail className="h-4 w-4 text-blue-600" />
                      <p className="text-sm font-medium text-gray-500">Email Address</p>
                    </div>
                    <p className="text-lg font-semibold text-gray-900" data-testid="profile-email">{user.email}</p>
                  </div>
                  
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Phone className="h-4 w-4 text-blue-600" />
                      <p className="text-sm font-medium text-gray-500">Phone Number</p>
                    </div>
                    <p className="text-lg font-semibold text-gray-900" data-testid="profile-phone">{user.phone}</p>
                  </div>
                  
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <p className="text-sm font-medium text-gray-500">Account Type</p>
                    </div>
                    <p className="text-lg font-semibold text-gray-900 capitalize" data-testid="profile-role">{user.role}</p>
                  </div>
                  
                  {user.city && (
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <p className="text-sm font-medium text-gray-500">City</p>
                      </div>
                      <p className="text-lg font-semibold text-gray-900">{user.city}</p>
                    </div>
                  )}
                  
                  {user.state && (
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <p className="text-sm font-medium text-gray-500">State</p>
                      </div>
                      <p className="text-lg font-semibold text-gray-900">{user.state}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="wishlist">
            {wishlistVehicles.length === 0 ? (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-16 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-red-100 to-pink-100 rounded-full flex items-center justify-center">
                    <Heart className="h-10 w-10 text-red-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h3>
                  <p className="text-gray-600 mb-6">Start adding vehicles you love to keep track of them</p>
                  <Button 
                    onClick={() => navigate('/search')} 
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700" 
                    data-testid="browse-vehicles-btn"
                  >
                    Browse Vehicles
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Your Saved Vehicles</h3>
                  <p className="text-gray-600">You have {wishlistVehicles.length} vehicle{wishlistVehicles.length !== 1 ? 's' : ''} in your wishlist</p>
                </div>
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
              </div>
            )}
          </TabsContent>

          <TabsContent value="compare">
            {compareVehicles.length === 0 ? (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-16 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-full flex items-center justify-center">
                    <GitCompare className="h-10 w-10 text-cyan-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">No vehicles to compare</h3>
                  <p className="text-gray-600 mb-6">Add vehicles to compare their specifications side by side</p>
                  <Button 
                    onClick={() => navigate('/search')} 
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700" 
                    data-testid="browse-vehicles-btn"
                  >
                    Browse Vehicles
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Compare Vehicles</h3>
                  <p className="text-gray-600">{compareVehicles.length} vehicle{compareVehicles.length !== 1 ? 's' : ''} added for comparison</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="compare-grid">
                  {compareVehicles.map(vehicle => (
                    <VehicleCard key={vehicle.id} vehicle={vehicle} />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="bookings">
            {bookings.length === 0 ? (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-16 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-orange-100 to-amber-100 rounded-full flex items-center justify-center">
                    <Calendar className="h-10 w-10 text-orange-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">No bookings yet</h3>
                  <p className="text-gray-600">Book test drives to experience vehicles firsthand</p>
                </CardContent>
              </Card>
            ) : (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Your Bookings</h3>
                  <p className="text-gray-600">{bookings.length} test drive{bookings.length !== 1 ? 's' : ''} scheduled</p>
                </div>
                <div className="space-y-4" data-testid="bookings-list">
                  {bookings.map(booking => (
                    <Card key={booking.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-lg flex items-center justify-center">
                                <Calendar className="h-6 w-6 text-white" />
                              </div>
                              <div>
                                <p className="font-bold text-lg text-gray-900">Test Drive Booking</p>
                                <p className="text-sm text-gray-500">Booking ID: {booking.id.substring(0, 8).toUpperCase()}</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 pl-15">
                              <div>
                                <p className="text-sm text-gray-500 mb-1">Preferred Date</p>
                                <p className="font-semibold text-gray-900">{booking.preferred_date}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500 mb-1">Preferred Time</p>
                                <p className="font-semibold text-gray-900">{booking.preferred_time}</p>
                              </div>
                            </div>
                            {booking.notes && (
                              <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100 pl-15">
                                <p className="text-sm text-gray-500 mb-1">Notes</p>
                                <p className="text-sm text-gray-700">{booking.notes}</p>
                              </div>
                            )}
                          </div>
                          <Badge className={`${
                            booking.status === 'confirmed' ? 'bg-green-500 hover:bg-green-600' :
                            booking.status === 'pending' ? 'bg-yellow-500 hover:bg-yellow-600' :
                            booking.status === 'completed' ? 'bg-blue-500 hover:bg-blue-600' :
                            'bg-red-500 hover:bg-red-600'
                          } text-white border-0 px-4 py-1 text-sm font-semibold`}>
                            {booking.status.toUpperCase()}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="transactions">
            {transactions.length === 0 ? (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-16 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center">
                    <CreditCard className="h-10 w-10 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">No transactions yet</h3>
                  <p className="text-gray-600">Your payment history will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Transaction History</h3>
                  <p className="text-gray-600">{transactions.length} transaction{transactions.length !== 1 ? 's' : ''} recorded</p>
                </div>
                <div className="space-y-4" data-testid="transactions-list">
                  {transactions.map(transaction => (
                    <Card key={transaction.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                                <CreditCard className="h-6 w-6 text-white" />
                              </div>
                              <div>
                                <p className="font-bold text-2xl text-gray-900">{formatINR(transaction.amount)}</p>
                                <p className="text-sm text-gray-500">Transaction ID: {transaction.id.substring(0, 8).toUpperCase()}</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4 pl-15">
                              <div>
                                <p className="text-sm text-gray-500 mb-1">Type</p>
                                <p className="font-semibold text-gray-900 capitalize">{transaction.transaction_type.replace('_', ' ')}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500 mb-1">Payment Method</p>
                                <p className="font-semibold text-gray-900 uppercase">{transaction.payment_method}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500 mb-1">Payment ID</p>
                                <p className="font-semibold text-gray-900 font-mono text-xs">{transaction.payment_id || 'N/A'}</p>
                              </div>
                            </div>
                          </div>
                          <Badge className={`${
                            transaction.status === 'completed' ? 'bg-green-500 hover:bg-green-600' :
                            transaction.status === 'pending' ? 'bg-yellow-500 hover:bg-yellow-600' :
                            transaction.status === 'failed' ? 'bg-red-500 hover:bg-red-600' :
                            'bg-gray-500 hover:bg-gray-600'
                          } text-white border-0 px-4 py-1 text-sm font-semibold`}>
                            {transaction.status.toUpperCase()}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
