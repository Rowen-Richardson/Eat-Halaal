
import React from 'react';
import { Facebook, Instagram, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-foreground text-background py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <h3 className="text-2xl font-bold text-gradient mb-4">Eat Halaal</h3>
            <p className="text-background/80 mb-6">
              Discover verified Halaal restaurants across South Africa. 
              From local gems to franchise favorites.
            </p>
            <div className="flex space-x-4">
              <Facebook className="h-6 w-6 text-background/60 hover:text-secondary cursor-pointer transition-colors" />
              <Instagram className="h-6 w-6 text-background/60 hover:text-secondary cursor-pointer transition-colors" />
              <Twitter className="h-6 w-6 text-background/60 hover:text-secondary cursor-pointer transition-colors" />
            </div>
          </div>

          {/* Discover */}
          <div>
            <h4 className="font-semibold mb-4">Discover</h4>
            <ul className="space-y-2 text-background/80">
              <li><a href="#" className="hover:text-secondary transition-colors">Restaurants</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Cuisines</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Cities</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Top Rated</a></li>
            </ul>
          </div>

          {/* For Restaurants */}
          <div>
            <h4 className="font-semibold mb-4">For Restaurants</h4>
            <ul className="space-y-2 text-background/80">
              <li><a href="#" className="hover:text-secondary transition-colors">Add Restaurant</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Verification</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Menu Management</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Analytics</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-background/80">
              <li><a href="#" className="hover:text-secondary transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Community Guidelines</a></li>
              <li><a href="#" className="hover:text-secondary transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-background/20 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-background/60 mb-4 md:mb-0">
            © 2024 Eat Halaal. Built with love for South Africa's Halaal community.
          </p>
          <div className="flex space-x-6 text-background/60">
            <a href="#" className="hover:text-secondary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-secondary transition-colors">Privacy</a>
            <a href="#" className="hover:text-secondary transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
