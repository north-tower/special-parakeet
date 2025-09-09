'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Plus, Menu, X, Home, MapIcon } from 'lucide-react';
import DeveloperSignature from './DeveloperSignature';
import { Button } from '@/components/ui/button';

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link 
              href="/" 
              className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
              onClick={closeMobileMenu}
            >
              <div className="relative">
                <MapPin className="h-7 w-7 text-primary" />
                <div className="absolute -top-1 -right-1 h-3 w-3 bg-primary/20 rounded-full animate-pulse" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
                Location Tracker
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="flex items-center space-x-2 text-sm font-medium transition-colors hover:text-primary text-foreground/70 hover:text-foreground"
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <Link
              href="/locations"
              className="flex items-center space-x-2 text-sm font-medium transition-colors hover:text-primary text-foreground/70 hover:text-foreground"
            >
              <MapIcon className="h-4 w-4" />
              <span>Locations</span>
            </Link>
            <div className="flex items-center space-x-4">
              <DeveloperSignature variant="minimal" />
              <Button variant="default" size="sm" asChild className="shadow-sm hover:shadow-md transition-shadow">
                <Link href="/add" className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Add Location</span>
                </Link>
              </Button>
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMobileMenu}
              className="p-2"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 border-t bg-background/95 backdrop-blur">
              <Link
                href="/"
                className="flex items-center space-x-3 px-3 py-3 rounded-md text-base font-medium transition-colors hover:bg-accent hover:text-accent-foreground text-foreground/70"
                onClick={closeMobileMenu}
              >
                <Home className="h-5 w-5" />
                <span>Home</span>
              </Link>
              <Link
                href="/locations"
                className="flex items-center space-x-3 px-3 py-3 rounded-md text-base font-medium transition-colors hover:bg-accent hover:text-accent-foreground text-foreground/70"
                onClick={closeMobileMenu}
              >
                <MapIcon className="h-5 w-5" />
                <span>Locations</span>
              </Link>
              <div className="px-3 py-2">
                <Button variant="default" size="sm" asChild className="w-full justify-start shadow-sm">
                  <Link href="/add" onClick={closeMobileMenu} className="flex items-center space-x-2">
                    <Plus className="h-4 w-4" />
                    <span>Add Location</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}