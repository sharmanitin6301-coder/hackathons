import React, { createContext, useContext, useState } from 'react';
import { RouteDetails } from '../services/routingService';

export type EmergencyType = 'ambulance' | 'police' | 'fire' | 'other';

export interface RouteContextType {
  route: RouteDetails | null;
  setRoute: (route: RouteDetails | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  
  // Custom Dynamic Place coordinates & names
  startCoords: [number, number];
  setStartCoords: (coords: [number, number]) => void;
  startName: string;
  setStartName: (name: string) => void;
  
  destCoords: [number, number];
  setDestCoords: (coords: [number, number]) => void;
  destName: string;
  setDestName: (name: string) => void;
  
  // Custom Emergency configuration selectors
  emergencyType: EmergencyType;
  setEmergencyType: (type: EmergencyType) => void;
  
  // Selection Mode triggers ('start' = next click sets origin, 'dest' = sets end, 'none' = default)
  selectionMode: 'start' | 'dest' | 'none';
  setSelectionMode: (mode: 'start' | 'dest' | 'none') => void;
  
  // Dynamic Route Warnings and Hazards logs
  hazardAlerts: string[];
  setHazardAlerts: (alerts: string[]) => void;
}

const RouteContext = createContext<RouteContextType | undefined>(undefined);

export const RouteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RouteDetails | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Default values mapping to step positions initially
  const [startCoords, setStartCoords] = useState<[number, number]>([28.6129, 77.2295]); // India Gate
  const [startName, setStartName] = useState<string>("India Gate — Ambulance Terminal");
  const [destCoords, setDestCoords] = useState<[number, number]>([28.5672, 77.2100]); // AIIMS Delhi
  const [destName, setDestName] = useState<string>("AIIMS Delhi Hospital");
  
  const [emergencyType, setEmergencyType] = useState<EmergencyType>('ambulance');
  const [selectionMode, setSelectionMode] = useState<'start' | 'dest' | 'none'>('none');
  const [hazardAlerts, setHazardAlerts] = useState<string[]>([]);

  return (
    <RouteContext.Provider value={{ 
      route, setRoute, 
      isLoading, setIsLoading, 
      error, setError,
      startCoords, setStartCoords,
      startName, setStartName,
      destCoords, setDestCoords,
      destName, setDestName,
      emergencyType, setEmergencyType,
      selectionMode, setSelectionMode,
      hazardAlerts, setHazardAlerts
    }}>
      {children}
    </RouteContext.Provider>
  );
};

export const useRoute = () => {
  const context = useContext(RouteContext);
  if (context === undefined) {
    throw new Error('useRoute must be used within a RouteProvider');
  }
  return context;
};
