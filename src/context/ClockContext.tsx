import React, { createContext, useContext, useState, useEffect } from 'react';

const ClockContext = createContext<number>(Date.now());

export function ClockProvider({ children }: { children: React.ReactNode }) {
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <ClockContext.Provider value={tick}>{children}</ClockContext.Provider>
  );
}

export function useClockTick(): number {
  return useContext(ClockContext);
}
