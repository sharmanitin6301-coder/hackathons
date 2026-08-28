import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { TrafficCondition, TrafficIncident, fetchTrafficData } from '../services/trafficService';

interface TrafficContextType {
  conditions: TrafficCondition[];
  incidents: TrafficIncident[];
  isLoading: boolean;
  isSimulated: boolean;
  error: string | null;
  lastUpdated: string | null;
  nextRefreshSeconds: number;
  refreshTraffic: () => Promise<void>;
}

const TrafficContext = createContext<TrafficContextType | undefined>(undefined);

const POLLING_INTERVAL_SEC = 30; // 30-second interval

export const TrafficProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [conditions, setConditions] = useState<TrafficCondition[]>([]);
  const [incidents, setIncidents] = useState<TrafficIncident[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSimulated, setIsSimulated] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [nextRefreshSeconds, setNextRefreshSeconds] = useState<number>(POLLING_INTERVAL_SEC);

  const refreshTraffic = useCallback(async () => {
    setIsLoading(true);
    // Note: If updating fails, keep previous valid metrics and incidents on screen 
    // rather than rendering an empty list, complying with non-crashing guidelines.
    try {
      const data = await fetchTrafficData();
      setConditions(data.conditions);
      setIncidents(data.incidents);
      setIsSimulated(data.isSimulated);
      setLastUpdated(new Date().toLocaleTimeString());
      setError(null); // Clear errors since fetch succeeded
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load real-time Delhi traffic data.");
    } finally {
      setIsLoading(false);
      setNextRefreshSeconds(POLLING_INTERVAL_SEC); // Reset refresh countdown
    }
  }, []);

  // Fetch traffic telemetry on mount, and schedule periodic polling
  useEffect(() => {
    refreshTraffic();
    
    // Set up a finer 1-second interval to handle real-time timer countdowns in the UI
    const countdownInterval = setInterval(() => {
      setNextRefreshSeconds((prev) => {
        if (prev <= 1) {
          refreshTraffic();
          return POLLING_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(countdownInterval);
    };
  }, [refreshTraffic]);

  return (
    <TrafficContext.Provider value={{ 
      conditions, 
      incidents, 
      isLoading, 
      isSimulated, 
      error, 
      lastUpdated, 
      nextRefreshSeconds, 
      refreshTraffic 
    }}>
      {children}
    </TrafficContext.Provider>
  );
};

export const useTraffic = () => {
  const context = useContext(TrafficContext);
  if (context === undefined) {
    throw new Error('useTraffic must be used within a TrafficProvider');
  }
  return context;
};
