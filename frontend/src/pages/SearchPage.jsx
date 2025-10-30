import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchFilters } from '../components/SearchFilters';
import { VehicleCard } from '../components/VehicleCard';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { vehicleAPI } from '../api/api';
import { Grid, List, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [hasMore, setHasMore] = useState(true);
  
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || undefined,  // General search query
    vehicle_type: searchParams.get('vehicle_type') || undefined,
    condition: searchParams.get('condition') || undefined,
    make: searchParams.get('make') || undefined,
    model: searchParams.get('model') || undefined,
    city: searchParams.get('city') || undefined,
    min_price: searchParams.get('min_price') ? parseFloat(searchParams.get('min_price')) : undefined,
    max_price: searchParams.get('max_price') ? parseFloat(searchParams.get('max_price')) : undefined,
    fuel_type: searchParams.get('fuel_type') || undefined,
    transmission: searchParams.get('transmission') || undefined,
    seller_type: searchParams.get('seller_type') || undefined,
    min_year: searchParams.get('min_year') ? parseInt(searchParams.get('min_year')) : undefined,
    max_year: searchParams.get('max_year') ? parseInt(searchParams.get('max_year')) : undefined,
    sort_by: searchParams.get('sort_by') || 'created_at',
    sort_order: searchParams.get('sort_order') || 'desc'
  });

  // Sync filters with URL params when URL changes
  useEffect(() => {
    setFilters({
      q: searchParams.get('q') || undefined,
      vehicle_type: searchParams.get('vehicle_type') || undefined,
      condition: searchParams.get('condition') || undefined,
      make: searchParams.get('make') || undefined,
      model: searchParams.get('model') || undefined,
      city: searchParams.get('city') || undefined,
      min_price: searchParams.get('min_price') ? parseFloat(searchParams.get('min_price')) : undefined,
      max_price: searchParams.get('max_price') ? parseFloat(searchParams.get('max_price')) : undefined,
      fuel_type: searchParams.get('fuel_type') || undefined,
      transmission: searchParams.get('transmission') || undefined,
      seller_type: searchParams.get('seller_type') || undefined,
      min_year: searchParams.get('min_year') ? parseInt(searchParams.get('min_year')) : undefined,
      max_year: searchParams.get('max_year') ? parseInt(searchParams.get('max_year')) : undefined,
      sort_by: searchParams.get('sort_by') || 'created_at',
      sort_order: searchParams.get('sort_order') || 'desc'
    });
  }, [searchParams]);

  useEffect(() => {
    loadVehicles();
  }, [filters]);

  const loadVehicles = async (append = false) => {
    try {
      setLoading(true);
      const params = { ...filters, skip: append ? vehicles.length : 0, limit: 20 };
      
      // Clean up undefined values
      Object.keys(params).forEach(key => {
        if (params[key] === undefined || params[key] === '__all__') {
          delete params[key];
        }
      });
      
      const res = await vehicleAPI.getVehicles(params);
      
      if (append) {
        setVehicles(prev => [...prev, ...res.data]);
      } else {
        setVehicles(res.data);
      }
      
      setHasMore(res.data.length === 20);
    } catch (error) {
      toast.error('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    
    // Update URL
    const params = new URLSearchParams();
    Object.keys(updated).forEach(key => {
      if (updated[key] !== undefined && updated[key] !== '__all__') {
        params.set(key, updated[key]);
      }
    });
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    const cleared = {
      sort_by: 'created_at',
      sort_order: 'desc'
    };
    setFilters(cleared);
    setSearchParams(new URLSearchParams());
  };

  const handleSortChange = (value) => {
    const [sort_by, sort_order] = value.split('_');
    handleFilterChange({ sort_by, sort_order });
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="search-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <SearchFilters 
              filters={filters} 
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            {/* Header */}
            <div className="bg-white rounded-lg p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold" data-testid="results-count">
                  {loading ? 'Loading...' : `${vehicles.length} Results`}
                </h2>
              </div>
              
              <div className="flex items-center gap-4">
                {/* Sort */}
                <Select value={`${filters.sort_by}_${filters.sort_order}`} onValueChange={handleSortChange}>
                  <SelectTrigger className="w-48" data-testid="sort-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="created_at_desc">Newest First</SelectItem>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                    <SelectItem value="year_desc">Year: Newest</SelectItem>
                    <SelectItem value="year_asc">Year: Oldest</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Toggle */}
                <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    data-testid="view-grid-btn"
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    data-testid="view-list-btn"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Vehicle Grid/List */}
            {loading && vehicles.length === 0 ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : vehicles.length === 0 ? (
              <div className="bg-white rounded-lg p-12 text-center">
                <p className="text-gray-500 text-lg">No vehicles found. Try adjusting your filters.</p>
              </div>
            ) : (
              <>
                <div className={`grid gap-6 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                    : 'grid-cols-1'
                }`} data-testid="vehicles-grid">
                  {vehicles.map(vehicle => (
                    <VehicleCard key={vehicle.id} vehicle={vehicle} />
                  ))}
                </div>

                {/* Load More */}
                {hasMore && (
                  <div className="mt-8 text-center">
                    <Button 
                      onClick={() => loadVehicles(true)}
                      disabled={loading}
                      data-testid="load-more-btn"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        'Load More'
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
