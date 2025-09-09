'use client';

import React from 'react';
import { MapPin, Database, Globe, Code, Palette, Zap } from 'lucide-react';
import DeveloperSignature from './DeveloperSignature';

interface Technology {
  name: string;
  description: string;
  icon: React.ReactNode;
  category: 'frontend' | 'backend' | 'database' | 'mapping' | 'styling' | 'deployment';
}

const technologies: Technology[] = [
  {
    name: 'Next.js 15',
    description: 'React framework with App Router, Server Components, and optimized performance',
    icon: <Code className="w-5 h-5" />,
    category: 'frontend'
  },
  {
    name: 'React 19',
    description: 'Modern React with hooks, concurrent features, and improved rendering',
    icon: <Code className="w-5 h-5" />,
    category: 'frontend'
  },
  {
    name: 'TypeScript',
    description: 'Type-safe JavaScript with enhanced developer experience and reliability',
    icon: <Code className="w-5 h-5" />,
    category: 'frontend'
  },
  {
    name: 'Mapbox GL JS',
    description: 'Interactive maps with custom styling, markers, and real-time data visualization',
    icon: <MapPin className="w-5 h-5" />,
    category: 'mapping'
  },
  {
    name: 'Firebase Firestore',
    description: 'NoSQL cloud database with real-time synchronization and offline support',
    icon: <Database className="w-5 h-5" />,
    category: 'database'
  },
  {
    name: 'Tailwind CSS',
    description: 'Utility-first CSS framework with responsive design and custom components',
    icon: <Palette className="w-5 h-5" />,
    category: 'styling'
  },
  {
    name: 'Vercel',
    description: 'Edge deployment platform with automatic scaling and global CDN',
    icon: <Globe className="w-5 h-5" />,
    category: 'deployment'
  },
  {
    name: 'Geolocation API',
    description: 'Browser-native GPS location services with high-precision positioning',
    icon: <Zap className="w-5 h-5" />,
    category: 'frontend'
  }
];

const categories = {
  frontend: 'Frontend',
  backend: 'Backend', 
  database: 'Database',
  mapping: 'Mapping',
  styling: 'Styling',
  deployment: 'Deployment'
};

export default function PortfolioFooter() {
  return (
    <footer className="bg-gradient-to-br from-slate-50 to-slate-100 border-t border-slate-200">
      <div className="container mx-auto px-4 py-12">
        {/* Project Description */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-blue-600" />
            Modern Location Tracker
          </h2>
          <p className="text-slate-700 text-lg leading-relaxed max-w-3xl">
            A full-stack location tracking application that combines modern web technologies 
            to deliver an intuitive, real-time mapping experience. Built with performance, 
            scalability, and user experience in mind.
          </p>
        </div>

        {/* Technology Stack */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-slate-900 mb-6">Technology Stack</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(categories).map(([key, categoryName]) => {
              const categoryTechs = technologies.filter(tech => tech.category === key);
              if (categoryTechs.length === 0) return null;
              
              return (
                <div key={key} className="space-y-3">
                  <h4 className="font-medium text-slate-800 text-sm uppercase tracking-wide">
                    {categoryName}
                  </h4>
                  <div className="space-y-2">
                    {categoryTechs.map((tech, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-slate-200 hover:shadow-sm transition-shadow">
                        <div className="text-slate-600 mt-0.5">
                          {tech.icon}
                        </div>
                        <div>
                          <h5 className="font-medium text-slate-900 text-sm">{tech.name}</h5>
                          <p className="text-xs text-slate-600 leading-relaxed">{tech.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Features */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-slate-900 mb-4">Key Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              'Real-time GPS location tracking',
              'Interactive map visualization',
              'Location clustering and focus modes',
              'Offline-first data synchronization',
              'Responsive design for all devices',
              'High-precision coordinate management',
              'Search and filter functionality',
              'Modern UI with smooth animations'
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-slate-700">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Developer Signature */}
        <div className="pt-6 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="text-sm text-slate-600">
              <p className="mb-2">
                This project demonstrates modern web development practices with a focus on 
                performance, user experience, and scalable architecture.
              </p>
              <p>
                Built as a portfolio project showcasing full-stack development capabilities.
              </p>
            </div>
            <DeveloperSignature 
              variant="detailed" 
              showGitHub={true}
              showPortfolio={false}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
