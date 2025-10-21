import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { vehicleAPI } from '../api/api';
import { formatINR } from '../utils/formatCurrency';
import { X } from 'lucide-react';

export const SearchFilters = ({ filters, onFilterChange, onClearFilters }) => {
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    loadFilterOptions();
  }, [filters.vehicle_type]);

  useEffect(() => {
    if (filters.make) {
      loadModels(filters.make);
    } else {
      setModels([]);
    }
  }, [filters.make]);

  const loadFilterOptions = async () => {
    try {
      const [makesRes, citiesRes] = await Promise.all([
        vehicleAPI.getMakes(filters.vehicle_type),
        vehicleAPI.getCities()
      ]);
      setMakes(makesRes.data.makes);
      setCities(citiesRes.data.cities);
    } catch (error) {
      console.error('Error loading filter options:', error);
    }
  };

  const loadModels = async (make) => {
    try {
      const res = await vehicleAPI.getModels(make, filters.vehicle_type);
      setModels(res.data.models);
    } catch (error) {
      console.error('Error loading models:', error);
    }
  };

  const handlePriceChange = (values) => {
    onFilterChange({ min_price: values[0], max_price: values[1] });
  };

  const activeFiltersCount = Object.keys(filters).filter(k => filters[k] && k !== 'sort_by' && k !== 'sort_order').length;

  return (
    <Card className="sticky top-20" data-testid="search-filters">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">Filters</CardTitle>
          {activeFiltersCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClearFilters}
              data-testid="clear-filters-btn"
            >
              <X className="h-4 w-4 mr-1" />
              Clear ({activeFiltersCount})
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Vehicle Type */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Vehicle Type</Label>
          <Select value={filters.vehicle_type || ''} onValueChange={(val) => onFilterChange({ vehicle_type: val || undefined })}>
            <SelectTrigger data-testid="filter-vehicle-type">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All</SelectItem>
              <SelectItem value="car">Cars</SelectItem>
              <SelectItem value="bike">Bikes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Condition */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Condition</Label>
          <Select value={filters.condition || ''} onValueChange={(val) => onFilterChange({ condition: val || undefined })}>
            <SelectTrigger data-testid="filter-condition">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="used">Used</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Make */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Make</Label>
          <Select value={filters.make || ''} onValueChange={(val) => onFilterChange({ make: val || undefined, model: undefined })}>
            <SelectTrigger data-testid="filter-make">
              <SelectValue placeholder="All Makes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All Makes</SelectItem>
              {makes.map(make => (
                <SelectItem key={make} value={make}>{make}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Model */}
        {filters.make && models.length > 0 && (
          <div>
            <Label className="text-sm font-medium mb-2 block">Model</Label>
            <Select value={filters.model || ''} onValueChange={(val) => onFilterChange({ model: val || undefined })}>
              <SelectTrigger data-testid="filter-model">
                <SelectValue placeholder="All Models" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All Models</SelectItem>
                {models.map(model => (
                  <SelectItem key={model} value={model}>{model}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Price Range */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Price Range (INR)</Label>
          <div className="pt-2">
            <Slider
              min={0}
              max={10000000}
              step={50000}
              value={[filters.min_price || 0, filters.max_price || 10000000]}
              onValueChange={handlePriceChange}
              className="mb-4"
              data-testid="filter-price-slider"
            />
            <div className="flex justify-between text-sm text-gray-600">
              <span data-testid="filter-min-price">{formatINR(filters.min_price || 0)}</span>
              <span data-testid="filter-max-price">{formatINR(filters.max_price || 10000000)}</span>
            </div>
          </div>
        </div>

        {/* Fuel Type */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Fuel Type</Label>
          <Select value={filters.fuel_type || ''} onValueChange={(val) => onFilterChange({ fuel_type: val || undefined })}>
            <SelectTrigger data-testid="filter-fuel-type">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All</SelectItem>
              <SelectItem value="petrol">Petrol</SelectItem>
              <SelectItem value="diesel">Diesel</SelectItem>
              <SelectItem value="electric">Electric</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
              <SelectItem value="cng">CNG</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Transmission */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Transmission</Label>
          <Select value={filters.transmission || ''} onValueChange={(val) => onFilterChange({ transmission: val || undefined })}>
            <SelectTrigger data-testid="filter-transmission">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All</SelectItem>
              <SelectItem value="manual">Manual</SelectItem>
              <SelectItem value="automatic">Automatic</SelectItem>
              <SelectItem value="amt">AMT</SelectItem>
              <SelectItem value="cvt">CVT</SelectItem>
              <SelectItem value="dct">DCT</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* City */}
        <div>
          <Label className="text-sm font-medium mb-2 block">City</Label>
          <Select value={filters.city || ''} onValueChange={(val) => onFilterChange({ city: val || undefined })}>
            <SelectTrigger data-testid="filter-city">
              <SelectValue placeholder="All Cities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All Cities</SelectItem>
              {cities.map(city => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Year Range */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Year Range</Label>
          <div className="grid grid-cols-2 gap-2">
            <Select value={filters.min_year?.toString() || ''} onValueChange={(val) => onFilterChange({ min_year: val ? parseInt(val) : undefined })}>
              <SelectTrigger data-testid="filter-min-year">
                <SelectValue placeholder="From" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Any</SelectItem>
                {Array.from({ length: 25 }, (_, i) => 2025 - i).map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.max_year?.toString() || ''} onValueChange={(val) => onFilterChange({ max_year: val ? parseInt(val) : undefined })}>
              <SelectTrigger data-testid="filter-max-year">
                <SelectValue placeholder="To" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Any</SelectItem>
                {Array.from({ length: 25 }, (_, i) => 2025 - i).map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Seller Type */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Seller Type</Label>
          <Select value={filters.seller_type || ''} onValueChange={(val) => onFilterChange({ seller_type: val || undefined })}>
            <SelectTrigger data-testid="filter-seller-type">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">All</SelectItem>
              <SelectItem value="private">Private</SelectItem>
              <SelectItem value="dealer">Dealer</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};
