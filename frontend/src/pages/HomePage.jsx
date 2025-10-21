import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { VehicleCard } from '../components/VehicleCard';
import { vehicleAPI } from '../api/api';
import { Search, Car, Bike, Sparkles, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export const HomePage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredVehicles, setFeaturedVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedVehicles();
  }, []);

  const loadFeaturedVehicles = async () => {
    try {
      const res = await vehicleAPI.getFeatured();
      setFeaturedVehicles(res.data);
    } catch (error) {
      toast.error('Failed to load featured vehicles');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 py-20 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent leading-tight" data-testid="hero-title">
              Find Your Perfect Ride in India
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Discover the best deals on new & used cars and bikes across India. From budget-friendly to luxury, we have it all.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="Search by make, model, or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 h-14 text-base bg-white shadow-lg border-0"
                    data-testid="hero-search-input"
                  />
                </div>
                <Button type="submit" size="lg" className="h-14 px-8" data-testid="hero-search-btn">
                  Search
                </Button>
              </div>
            </form>

            {/* Quick Categories */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-0 bg-white"
                onClick={() => navigate('/search?vehicle_type=car')}
                data-testid="category-cars"
              >
                <CardContent className="p-6 text-center">
                  <Car className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <h3 className="font-semibold">Cars</h3>
                </CardContent>
              </Card>
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-0 bg-white"
                onClick={() => navigate('/search?vehicle_type=bike')}
                data-testid="category-bikes"
              >
                <CardContent className="p-6 text-center">
                  <Bike className="h-8 w-8 mx-auto mb-2 text-cyan-600" />
                  <h3 className="font-semibold">Bikes</h3>
                </CardContent>
              </Card>
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-0 bg-white"
                onClick={() => navigate('/search?condition=new')}
                data-testid="category-new"
              >
                <CardContent className="p-6 text-center">
                  <Sparkles className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <h3 className="font-semibold">New</h3>
                </CardContent>
              </Card>
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-0 bg-white"
                onClick={() => navigate('/search?condition=used')}
                data-testid="category-used"
              >
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                  <h3 className="font-semibold">Used</h3>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Vehicles */}
      {featuredVehicles.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2" data-testid="featured-title">Featured Deals</h2>
                <p className="text-gray-600">Handpicked vehicles with the best value</p>
              </div>
              <Button variant="outline" onClick={() => navigate('/search')} data-testid="view-all-btn">
                View All
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="featured-vehicles-grid">
              {featuredVehicles.map(vehicle => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose RideBazaar India?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-xl mb-2">Easy Search</h3>
              <p className="text-gray-600">Find your perfect vehicle with powerful filters and search options</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-xl mb-2">Verified Listings</h3>
              <p className="text-gray-600">All vehicles are verified with complete documentation and history</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="font-semibold text-xl mb-2">Best Prices</h3>
              <p className="text-gray-600">Competitive pricing with EMI options and finance solutions</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
