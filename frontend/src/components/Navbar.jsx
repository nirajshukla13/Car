import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Menu, User, Heart, GitCompare, Calendar, LogOut } from 'lucide-react';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNavigation = (path) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50" data-testid="main-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2" data-testid="navbar-logo">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              RideBazaar
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/search?vehicle_type=car" className="text-gray-700 hover:text-blue-600 transition-colors" data-testid="nav-cars">
              Cars
            </Link>
            <Link to="/search?vehicle_type=bike" className="text-gray-700 hover:text-blue-600 transition-colors" data-testid="nav-bikes">
              Bikes
            </Link>
            <Link to="/search?condition=new" className="text-gray-700 hover:text-blue-600 transition-colors" data-testid="nav-new">
              New
            </Link>
            <Link to="/search?condition=used" className="text-gray-700 hover:text-blue-600 transition-colors" data-testid="nav-used">
              Used
            </Link>

            {isAuthenticated ? (
              <>
                {user?.role === 'seller' || user?.role === 'dealer' ? (
                  <Link to="/seller/dashboard" data-testid="nav-seller-dashboard">
                    <Button variant="outline" size="sm">Dashboard</Button>
                  </Link>
                ) : null}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="flex items-center space-x-1" data-testid="user-menu-trigger">
                      <User className="h-4 w-4" />
                      <span>{user?.name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem asChild>
                      <Link to="/account" className="flex items-center cursor-pointer" data-testid="nav-account">
                        <User className="mr-2 h-4 w-4" />
                        My Account
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account?tab=wishlist" className="flex items-center cursor-pointer" data-testid="nav-wishlist">
                        <Heart className="mr-2 h-4 w-4" />
                        Wishlist
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account?tab=compare" className="flex items-center cursor-pointer" data-testid="nav-compare">
                        <GitCompare className="mr-2 h-4 w-4" />
                        Compare
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account?tab=bookings" className="flex items-center cursor-pointer" data-testid="nav-bookings">
                        <Calendar className="mr-2 h-4 w-4" />
                        Bookings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} data-testid="nav-logout">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button onClick={() => navigate('/auth')} size="sm" data-testid="nav-login-btn">
                Login / Register
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-toggle"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2" data-testid="mobile-menu">
            <button onClick={() => handleNavigation('/search?vehicle_type=car')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
              Cars
            </button>
            <button onClick={() => handleNavigation('/search?vehicle_type=bike')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
              Bikes
            </button>
            <button onClick={() => handleNavigation('/search?condition=new')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
              New
            </button>
            <button onClick={() => handleNavigation('/search?condition=used')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
              Used
            </button>
            {isAuthenticated ? (
              <>
                {user?.role === 'seller' || user?.role === 'dealer' ? (
                  <button onClick={() => handleNavigation('/seller/dashboard')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
                    Dashboard
                  </button>
                ) : null}
                <button onClick={() => handleNavigation('/account')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
                  My Account
                </button>
                <button onClick={() => handleNavigation('/account?tab=wishlist')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
                  Wishlist
                </button>
                <button onClick={() => handleNavigation('/account?tab=compare')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
                  Compare
                </button>
                <button onClick={() => handleNavigation('/account?tab=bookings')} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
                  Bookings
                </button>
                <button onClick={() => { setMobileMenuOpen(false); handleLogout(); }} className="block py-2 text-gray-700 hover:text-blue-600 w-full text-left">
                  Logout
                </button>
              </>
            ) : (
              <button onClick={() => handleNavigation('/auth')} className="block py-2 text-blue-600 font-medium w-full text-left">
                Login / Register
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
