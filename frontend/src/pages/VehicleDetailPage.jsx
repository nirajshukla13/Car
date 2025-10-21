import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { vehicleAPI, bookingAPI, wishlistAPI, compareAPI, transactionAPI } from '../api/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Slider } from '../components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { formatINR } from '../utils/formatCurrency';
import { calculateEMI } from '../utils/emiCalculator';
import { Heart, GitCompare, Calendar, MapPin, Gauge, Fuel, Users, Loader2, Phone, Mail } from 'lucide-react';
import { toast } from 'sonner';

export const VehicleDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isInCompare, setIsInCompare] = useState(false);
  
  // EMI Calculator state
  const [loanAmount, setLoanAmount] = useState(0);
  const [interestRate, setInterestRate] = useState(9.5);
  const [loanTenure, setLoanTenure] = useState(60);
  const [emi, setEmi] = useState(0);
  
  // Booking state
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  
  // Payment state
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState(0);

  useEffect(() => {
    loadVehicle();
  }, [id]);

  useEffect(() => {
    if (vehicle) {
      setLoanAmount(vehicle.price * 0.8); // 80% loan
      setDepositAmount(vehicle.price * 0.1); // 10% deposit
      checkWishlistAndCompare();
    }
  }, [vehicle, user]);

  useEffect(() => {
    if (loanAmount > 0) {
      const calculatedEmi = calculateEMI(loanAmount, interestRate, loanTenure);
      setEmi(calculatedEmi);
    }
  }, [loanAmount, interestRate, loanTenure]);

  const loadVehicle = async () => {
    try {
      const res = await vehicleAPI.getVehicle(id);
      setVehicle(res.data);
    } catch (error) {
      toast.error('Failed to load vehicle');
      navigate('/search');
    } finally {
      setLoading(false);
    }
  };

  const checkWishlistAndCompare = async () => {
    if (!isAuthenticated) return;
    
    try {
      const [wishlistRes, compareRes] = await Promise.all([
        wishlistAPI.getWishlist(user.id),
        compareAPI.getCompare(user.id)
      ]);
      
      setIsWishlisted(wishlistRes.data.includes(id));
      setIsInCompare(compareRes.data.includes(id));
    } catch (error) {
      console.error('Error checking wishlist/compare:', error);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to wishlist');
      navigate('/auth');
      return;
    }

    try {
      if (isWishlisted) {
        await wishlistAPI.removeFromWishlist(id, user.id);
        setIsWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.addToWishlist(id, user.id);
        setIsWishlisted(true);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  const handleCompare = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to compare');
      navigate('/auth');
      return;
    }

    try {
      if (isInCompare) {
        await compareAPI.removeFromCompare(id, user.id);
        setIsInCompare(false);
        toast.success('Removed from compare');
      } else {
        await compareAPI.addToCompare(id, user.id);
        setIsInCompare(true);
        toast.success('Added to compare');
      }
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error('Cannot compare more than 4 vehicles');
      } else {
        toast.error('Failed to update compare list');
      }
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to book');
      navigate('/auth');
      return;
    }

    if (!bookingDate || !bookingTime) {
      toast.error('Please select date and time');
      return;
    }

    try {
      await bookingAPI.createBooking({
        vehicle_id: id,
        booking_type: 'test_drive',
        preferred_date: bookingDate,
        preferred_time: bookingTime,
        notes: bookingNotes
      }, user.id);
      
      toast.success('Test drive booked successfully!');
      setBookingDialogOpen(false);
      setBookingDate('');
      setBookingTime('');
      setBookingNotes('');
    } catch (error) {
      toast.error('Failed to book test drive');
    }
  };

  const handlePayment = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to make payment');
      navigate('/auth');
      return;
    }

    try {
      const res = await transactionAPI.createTransaction({
        vehicle_id: id,
        amount: depositAmount,
        transaction_type: 'deposit'
      }, user.id);
      
      toast.success(`Payment of ${formatINR(depositAmount)} completed! Payment ID: ${res.data.payment_id}`);
      setPaymentDialogOpen(false);
    } catch (error) {
      toast.error('Payment failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!vehicle) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8" data-testid="vehicle-detail-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg p-6 mb-6">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2" data-testid="vehicle-detail-title">{vehicle.title}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {vehicle.city}, {vehicle.state}
                </span>
                <Badge>{vehicle.condition === 'new' ? 'New' : 'Used'}</Badge>
                <Badge variant="outline">{vehicle.vehicle_type === 'car' ? 'Car' : 'Bike'}</Badge>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600 mb-2" data-testid="vehicle-detail-price">{formatINR(vehicle.price)}</div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleWishlist} data-testid="wishlist-detail-btn">
                  <Heart className={`h-4 w-4 mr-1 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  {isWishlisted ? 'Wishlisted' : 'Wishlist'}
                </Button>
                <Button variant="outline" size="sm" onClick={handleCompare} data-testid="compare-detail-btn">
                  <GitCompare className="h-4 w-4 mr-1" />
                  {isInCompare ? 'In Compare' : 'Compare'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <Card>
              <CardContent className="p-0">
                <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
                  <img
                    src={vehicle.images[0] || 'https://via.placeholder.com/800x450?text=No+Image'}
                    alt={vehicle.title}
                    className="w-full h-full object-cover"
                    data-testid="vehicle-main-image"
                  />
                </div>
                {vehicle.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2 p-4">
                    {vehicle.images.slice(1, 5).map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt={`${vehicle.title} ${idx + 2}`}
                        className="w-full aspect-video object-cover rounded cursor-pointer hover:opacity-75 transition-opacity"
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Specifications */}
            <Card>
              <CardHeader>
                <CardTitle>Specifications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500">Make</Label>
                    <p className="font-medium" data-testid="spec-make">{vehicle.make}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Model</Label>
                    <p className="font-medium" data-testid="spec-model">{vehicle.model}</p>
                  </div>
                  {vehicle.variant && (
                    <div>
                      <Label className="text-gray-500">Variant</Label>
                      <p className="font-medium">{vehicle.variant}</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-gray-500">Year</Label>
                    <p className="font-medium" data-testid="spec-year">{vehicle.year}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Fuel Type</Label>
                    <p className="font-medium capitalize" data-testid="spec-fuel">{vehicle.fuel_type}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Transmission</Label>
                    <p className="font-medium capitalize" data-testid="spec-transmission">{vehicle.transmission}</p>
                  </div>
                  {vehicle.kms_driven > 0 && (
                    <div>
                      <Label className="text-gray-500">KMs Driven</Label>
                      <p className="font-medium" data-testid="spec-kms">{vehicle.kms_driven.toLocaleString('en-IN')} km</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-gray-500">Ownership</Label>
                    <p className="font-medium">{vehicle.ownership_count} Owner</p>
                  </div>
                  {vehicle.engine_cc && (
                    <div>
                      <Label className="text-gray-500">Engine</Label>
                      <p className="font-medium">{vehicle.engine_cc} cc</p>
                    </div>
                  )}
                  {vehicle.horsepower && (
                    <div>
                      <Label className="text-gray-500">Horsepower</Label>
                      <p className="font-medium">{vehicle.horsepower} HP</p>
                    </div>
                  )}
                  {vehicle.mileage && (
                    <div>
                      <Label className="text-gray-500">Mileage</Label>
                      <p className="font-medium">{vehicle.mileage}</p>
                    </div>
                  )}
                  {vehicle.color && (
                    <div>
                      <Label className="text-gray-500">Color</Label>
                      <p className="font-medium capitalize">{vehicle.color}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Vehicle History (for used) */}
            {vehicle.condition === 'used' && (
              <Card>
                <CardHeader>
                  <CardTitle>Vehicle History</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {vehicle.accident_history && (
                    <div>
                      <Label className="text-gray-500">Accident History</Label>
                      <p>{vehicle.accident_history}</p>
                    </div>
                  )}
                  {vehicle.service_records && (
                    <div>
                      <Label className="text-gray-500">Service Records</Label>
                      <p>{vehicle.service_records}</p>
                    </div>
                  )}
                  {vehicle.registration_year && (
                    <div>
                      <Label className="text-gray-500">Registration Year</Label>
                      <p>{vehicle.registration_year}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Actions & EMI */}
          <div className="space-y-6">
            {/* EMI Calculator */}
            <Card>
              <CardHeader>
                <CardTitle>EMI Calculator</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Loan Amount: {formatINR(loanAmount)}</Label>
                  <Slider
                    min={0}
                    max={vehicle.price}
                    step={10000}
                    value={[loanAmount]}
                    onValueChange={([val]) => setLoanAmount(val)}
                    className="mt-2"
                    data-testid="emi-loan-slider"
                  />
                </div>
                <div>
                  <Label>Interest Rate: {interestRate}%</Label>
                  <Slider
                    min={5}
                    max={15}
                    step={0.5}
                    value={[interestRate]}
                    onValueChange={([val]) => setInterestRate(val)}
                    className="mt-2"
                    data-testid="emi-rate-slider"
                  />
                </div>
                <div>
                  <Label>Loan Tenure: {loanTenure} months</Label>
                  <Slider
                    min={12}
                    max={84}
                    step={12}
                    value={[loanTenure]}
                    onValueChange={([val]) => setLoanTenure(val)}
                    className="mt-2"
                    data-testid="emi-tenure-slider"
                  />
                </div>
                <Separator />
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Monthly EMI</p>
                  <p className="text-2xl font-bold text-blue-600" data-testid="emi-amount">{formatINR(emi)}</p>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <Card>
              <CardContent className="p-6 space-y-3">
                <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full" size="lg" data-testid="book-test-drive-btn">
                      <Calendar className="mr-2 h-5 w-5" />
                      Schedule Test Drive
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Schedule Test Drive</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Preferred Date</Label>
                        <Input
                          type="date"
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                          data-testid="booking-date-input"
                        />
                      </div>
                      <div>
                        <Label>Preferred Time</Label>
                        <Input
                          type="time"
                          value={bookingTime}
                          onChange={(e) => setBookingTime(e.target.value)}
                          data-testid="booking-time-input"
                        />
                      </div>
                      <div>
                        <Label>Notes (Optional)</Label>
                        <Input
                          value={bookingNotes}
                          onChange={(e) => setBookingNotes(e.target.value)}
                          placeholder="Any special requests..."
                          data-testid="booking-notes-input"
                        />
                      </div>
                      <Button onClick={handleBooking} className="w-full" data-testid="confirm-booking-btn">
                        Confirm Booking
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full" size="lg" data-testid="reserve-vehicle-btn">
                      Reserve with Deposit
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Reserve Vehicle</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Vehicle Price</p>
                        <p className="text-xl font-bold">{formatINR(vehicle.price)}</p>
                      </div>
                      <div>
                        <Label>Deposit Amount: {formatINR(depositAmount)}</Label>
                        <Slider
                          min={vehicle.price * 0.05}
                          max={vehicle.price * 0.5}
                          step={1000}
                          value={[depositAmount]}
                          onValueChange={([val]) => setDepositAmount(val)}
                          className="mt-2"
                          data-testid="deposit-slider"
                        />
                      </div>
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-blue-600 font-medium">Mock Razorpay Payment</p>
                        <p className="text-xs text-gray-600 mt-1">This is a simulated payment for demo purposes</p>
                      </div>
                      <Button onClick={handlePayment} className="w-full" data-testid="confirm-payment-btn">
                        Pay {formatINR(depositAmount)}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Separator />
                
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-2">Seller Information</p>
                  <p className="capitalize">{vehicle.seller_type} Seller</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
