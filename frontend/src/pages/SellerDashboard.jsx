import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sellerAPI, vehicleAPI } from '../api/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { VehicleCard } from '../components/VehicleCard';
import { formatINR } from '../utils/formatCurrency';
import { Plus, TrendingUp, Eye, Calendar, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export const SellerDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  
  const [stats, setStats] = useState({ total_listings: 0, total_views: 0, total_bookings: 0 });
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  
  const [newVehicle, setNewVehicle] = useState({
    title: '',
    vehicle_type: 'car',
    condition: 'used',
    make: '',
    model: '',
    variant: '',
    year: new Date().getFullYear(),
    price: '',
    city: user?.city || '',
    state: user?.state || '',
    fuel_type: 'petrol',
    transmission: 'manual',
    kms_driven: '',
    ownership_count: 1,
    engine_cc: '',
    horsepower: '',
    mileage: '',
    color: '',
    images: [],
    seller_type: user?.role === 'dealer' ? 'dealer' : 'private'
  });

  useEffect(() => {
    // Wait for auth to finish loading
    if (authLoading) return;
    
    if (!isAuthenticated || (user?.role !== 'seller' && user?.role !== 'dealer')) {
      toast.error('Access denied. Seller/Dealer account required.');
      navigate('/');
      return;
    }
    loadDashboardData();
  }, [isAuthenticated, authLoading, user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, vehiclesRes] = await Promise.all([
        sellerAPI.getStats(user.id),
        sellerAPI.getVehicles(user.id)
      ]);
      
      setStats(statsRes.data);
      setVehicles(vehiclesRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    
    if (!newVehicle.title || !newVehicle.make || !newVehicle.model || !newVehicle.price) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      // Convert string numbers to actual numbers
      const vehicleData = {
        ...newVehicle,
        price: parseFloat(newVehicle.price),
        kms_driven: newVehicle.kms_driven ? parseInt(newVehicle.kms_driven) : 0,
        engine_cc: newVehicle.engine_cc ? parseInt(newVehicle.engine_cc) : null,
        horsepower: newVehicle.horsepower ? parseInt(newVehicle.horsepower) : null,
        images: newVehicle.images.filter(img => img.trim() !== '')
      };

      await vehicleAPI.createVehicle(vehicleData, user.id);
      toast.success('Vehicle added successfully!');
      setAddDialogOpen(false);
      loadDashboardData();
      
      // Reset form
      setNewVehicle({
        title: '',
        vehicle_type: 'car',
        condition: 'used',
        make: '',
        model: '',
        variant: '',
        year: new Date().getFullYear(),
        price: '',
        city: user?.city || '',
        state: user?.state || '',
        fuel_type: 'petrol',
        transmission: 'manual',
        kms_driven: '',
        ownership_count: 1,
        engine_cc: '',
        horsepower: '',
        mileage: '',
        color: '',
        images: [],
        seller_type: user?.role === 'dealer' ? 'dealer' : 'private'
      });
    } catch (error) {
      toast.error('Failed to add vehicle');
    }
  };

  const handleImageUrlAdd = (url) => {
    if (url.trim() && !newVehicle.images.includes(url.trim())) {
      setNewVehicle(prev => ({
        ...prev,
        images: [...prev.images, url.trim()]
      }));
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8" data-testid="seller-dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-vehicle-btn">
                <Plus className="h-4 w-4 mr-2" />
                Add Vehicle
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Vehicle</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddVehicle} className="space-y-4">
                <div>
                  <Label>Title *</Label>
                  <Input
                    value={newVehicle.title}
                    onChange={(e) => setNewVehicle({ ...newVehicle, title: e.target.value })}
                    placeholder="e.g., 2020 Maruti Swift VXI"
                    required
                    data-testid="vehicle-title-input"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Vehicle Type *</Label>
                    <Select value={newVehicle.vehicle_type} onValueChange={(val) => setNewVehicle({ ...newVehicle, vehicle_type: val })}>
                      <SelectTrigger data-testid="vehicle-type-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="car">Car</SelectItem>
                        <SelectItem value="bike">Bike</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Condition *</Label>
                    <Select value={newVehicle.condition} onValueChange={(val) => setNewVehicle({ ...newVehicle, condition: val })}>
                      <SelectTrigger data-testid="vehicle-condition-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="used">Used</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Make *</Label>
                    <Input
                      value={newVehicle.make}
                      onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
                      placeholder="Maruti"
                      required
                      data-testid="vehicle-make-input"
                    />
                  </div>
                  <div>
                    <Label>Model *</Label>
                    <Input
                      value={newVehicle.model}
                      onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                      placeholder="Swift"
                      required
                      data-testid="vehicle-model-input"
                    />
                  </div>
                  <div>
                    <Label>Variant</Label>
                    <Input
                      value={newVehicle.variant}
                      onChange={(e) => setNewVehicle({ ...newVehicle, variant: e.target.value })}
                      placeholder="VXI"
                      data-testid="vehicle-variant-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Year *</Label>
                    <Input
                      type="number"
                      value={newVehicle.year}
                      onChange={(e) => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) })}
                      min="1990"
                      max={new Date().getFullYear() + 1}
                      required
                      data-testid="vehicle-year-input"
                    />
                  </div>
                  <div>
                    <Label>Price (INR) *</Label>
                    <Input
                      type="number"
                      value={newVehicle.price}
                      onChange={(e) => setNewVehicle({ ...newVehicle, price: e.target.value })}
                      placeholder="500000"
                      required
                      data-testid="vehicle-price-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>City *</Label>
                    <Input
                      value={newVehicle.city}
                      onChange={(e) => setNewVehicle({ ...newVehicle, city: e.target.value })}
                      placeholder="Mumbai"
                      required
                      data-testid="vehicle-city-input"
                    />
                  </div>
                  <div>
                    <Label>State *</Label>
                    <Input
                      value={newVehicle.state}
                      onChange={(e) => setNewVehicle({ ...newVehicle, state: e.target.value })}
                      placeholder="Maharashtra"
                      required
                      data-testid="vehicle-state-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Fuel Type *</Label>
                    <Select value={newVehicle.fuel_type} onValueChange={(val) => setNewVehicle({ ...newVehicle, fuel_type: val })}>
                      <SelectTrigger data-testid="vehicle-fuel-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="petrol">Petrol</SelectItem>
                        <SelectItem value="diesel">Diesel</SelectItem>
                        <SelectItem value="electric">Electric</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                        <SelectItem value="cng">CNG</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Transmission *</Label>
                    <Select value={newVehicle.transmission} onValueChange={(val) => setNewVehicle({ ...newVehicle, transmission: val })}>
                      <SelectTrigger data-testid="vehicle-transmission-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual</SelectItem>
                        <SelectItem value="automatic">Automatic</SelectItem>
                        <SelectItem value="amt">AMT</SelectItem>
                        <SelectItem value="cvt">CVT</SelectItem>
                        <SelectItem value="dct">DCT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>KMs Driven</Label>
                    <Input
                      type="number"
                      value={newVehicle.kms_driven}
                      onChange={(e) => setNewVehicle({ ...newVehicle, kms_driven: e.target.value })}
                      placeholder="25000"
                      data-testid="vehicle-kms-input"
                    />
                  </div>
                  <div>
                    <Label>Engine CC</Label>
                    <Input
                      type="number"
                      value={newVehicle.engine_cc}
                      onChange={(e) => setNewVehicle({ ...newVehicle, engine_cc: e.target.value })}
                      placeholder="1197"
                      data-testid="vehicle-engine-input"
                    />
                  </div>
                  <div>
                    <Label>Horsepower</Label>
                    <Input
                      type="number"
                      value={newVehicle.horsepower}
                      onChange={(e) => setNewVehicle({ ...newVehicle, horsepower: e.target.value })}
                      placeholder="89"
                      data-testid="vehicle-horsepower-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Mileage</Label>
                    <Input
                      value={newVehicle.mileage}
                      onChange={(e) => setNewVehicle({ ...newVehicle, mileage: e.target.value })}
                      placeholder="22 km/l"
                      data-testid="vehicle-mileage-input"
                    />
                  </div>
                  <div>
                    <Label>Color</Label>
                    <Input
                      value={newVehicle.color}
                      onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
                      placeholder="White"
                      data-testid="vehicle-color-input"
                    />
                  </div>
                </div>

                <div>
                  <Label>Image URL (Add one at a time)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="image-url-input"
                      placeholder="https://example.com/image.jpg"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleImageUrlAdd(e.target.value);
                          e.target.value = '';
                        }
                      }}
                      data-testid="vehicle-image-input"
                    />
                    <Button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById('image-url-input');
                        handleImageUrlAdd(input.value);
                        input.value = '';
                      }}
                      data-testid="add-image-btn"
                    >
                      Add
                    </Button>
                  </div>
                  {newVehicle.images.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {newVehicle.images.map((img, idx) => (
                        <div key={idx} className="text-sm text-gray-600 flex items-center gap-2">
                          <span className="truncate flex-1">{idx + 1}. {img}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setNewVehicle(prev => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx)
                            }))}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full" data-testid="submit-vehicle-btn">
                  Add Vehicle
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total Listings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <p className="text-3xl font-bold" data-testid="stat-listings">{stats.total_listings}</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total Views</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Eye className="h-6 w-6 text-green-600" />
                </div>
                <p className="text-3xl font-bold" data-testid="stat-views">{stats.total_views}</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-orange-600" />
                </div>
                <p className="text-3xl font-bold" data-testid="stat-bookings">{stats.total_bookings}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Vehicles */}
        <Card>
          <CardHeader>
            <CardTitle>My Listings</CardTitle>
          </CardHeader>
          <CardContent>
            {vehicles.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No vehicles listed yet</p>
                <Button onClick={() => setAddDialogOpen(true)} data-testid="add-first-vehicle-btn">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Vehicle
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="seller-vehicles-grid">
                {vehicles.map(vehicle => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
