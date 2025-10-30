import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Heart, MapPin, Gauge, Fuel, Calendar } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';
import { wishlistAPI } from '../api/api';
import { toast } from 'sonner';

export const VehicleCard = ({ vehicle, isWishlisted = false, onWishlistChange }) => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [wishlisted, setWishlisted] = React.useState(isWishlisted);

  const handleWishlist = async (e) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please login to add to wishlist');
      navigate('/auth');
      return;
    }

    try {
      if (wishlisted) {
        await wishlistAPI.removeFromWishlist(vehicle.id, user.id);
        setWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.addToWishlist(vehicle.id, user.id);
        setWishlisted(true);
        toast.success('Added to wishlist');
      }
      if (onWishlistChange) onWishlistChange();
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  return (
    <Card 
      className="group cursor-pointer hover:shadow-xl transition-all duration-300 overflow-hidden border-0 bg-white"
      onClick={() => navigate(`/vehicle/${vehicle.id}`)}
      data-testid={`vehicle-card-${vehicle.id}`}
    >
      <div className="relative overflow-hidden aspect-video">
        <img
          src={vehicle.images[0] || 'https://via.placeholder.com/400x300?text=No+Image'}
          alt={vehicle.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <button
          onClick={handleWishlist}
          className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
          data-testid={`wishlist-btn-${vehicle.id}`}
        >
          <Heart className={`h-5 w-5 ${wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
        </button>
        
        {/* Badges container */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {vehicle.featured && (
            <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 border-0 shadow-lg" data-testid="featured-badge">
              Featured
            </Badge>
          )}
          {vehicle.condition === 'new' && (
            <Badge className="bg-gradient-to-r from-green-400 to-emerald-500 border-0 shadow-lg" data-testid="new-badge">
              New
            </Badge>
          )}
        </div>
      </div>
      
      <CardContent className="p-5">
        <h3 className="font-bold text-lg mb-2 line-clamp-1" data-testid="vehicle-title">{vehicle.title}</h3>
        
        <div className="flex items-baseline space-x-2 mb-3">
          <span className="text-2xl font-bold text-blue-600" data-testid="vehicle-price">{formatINR(vehicle.price)}</span>
          <span className="text-sm text-gray-500">{vehicle.year}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <MapPin className="h-4 w-4" />
            <span className="truncate" data-testid="vehicle-location">{vehicle.city}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Fuel className="h-4 w-4" />
            <span className="capitalize" data-testid="vehicle-fuel">{vehicle.fuel_type}</span>
          </div>
          {vehicle.kms_driven > 0 && (
            <div className="flex items-center space-x-1">
              <Gauge className="h-4 w-4" />
              <span data-testid="vehicle-kms">{vehicle.kms_driven.toLocaleString('en-IN')} km</span>
            </div>
          )}
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span className="capitalize" data-testid="vehicle-transmission">{vehicle.transmission}</span>
          </div>
        </div>

        <Button className="w-full" variant="outline" data-testid="view-details-btn">
          View Details
        </Button>
      </CardContent>
    </Card>
  );
};
