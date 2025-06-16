import React, { useState, useEffect } from 'react';

// Utility function for className merging (simplified version)
const cn = (...classes) => classes.filter(Boolean).join(' ');

const HeaderClock = () => {
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return { hours, minutes, seconds };
  };

  const { hours, minutes, seconds } = formatTime(time);
  
  // Get time-based styling
  const hour = time.getHours();
  const getTimeGradient = () => {
    if (hour >= 6 && hour < 12) return 'from-amber-500 to-orange-600'; // Morning
    if (hour >= 12 && hour < 18) return 'from-blue-500 to-cyan-600'; // Afternoon  
    if (hour >= 18 && hour < 22) return 'from-purple-500 to-pink-600'; // Evening
    return 'from-indigo-600 to-purple-700'; // Night
  };

  if (!mounted) return null;

  return (
    <div className="flex items-center justify-center p-4 bg-gray-50">
      {/* Demo header to show context */}
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between">
  
          
          {/* Beautiful Header Clock */}
          <div className="relative group">
            {/* Subtle glow effect */}
            <div className={`absolute -inset-1 bg-gradient-to-r ${getTimeGradient()} rounded-lg blur opacity-20 group-hover:opacity-40 transition-all duration-500`}></div>
            
            <div
              className={cn(
                'relative inline-flex items-center justify-center',
                'px-4 py-2.5',
                'font-mono text-sm font-semibold text-white',
                `bg-gradient-to-br ${getTimeGradient()}`,
                'rounded-lg shadow-md',
                'hover:-translate-y-0.5 hover:shadow-lg',
                'transition-all duration-300 ease-out',
                'select-none cursor-pointer',
                'border border-white/20',
                'backdrop-blur-sm',
                'sm:text-xs sm:px-3 sm:py-2'
              )}
            >
              {/* Animated background shine */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>
              
              {/* Time digits with individual animations */}
              <div className="relative z-10 flex items-center space-x-1">
                <span className="time-digit transform transition-all duration-200 group-hover:scale-110">
                  {hours}
                </span>
                <span className="time-separator text-white/80 animate-pulse">:</span>
                <span className="time-digit transform transition-all duration-200 group-hover:scale-110 delay-75">
                  {minutes}
                </span>
                <span className="time-separator text-white/60 text-xs">:</span>
                <span className="time-digit text-xs opacity-90 transform transition-all duration-200 group-hover:scale-110 delay-150">
                  {seconds}
                </span>
              </div>
              
              {/* Subtle tick indicator */}
              <div className="absolute -top-1 right-1 w-1 h-1 bg-white/60 rounded-full animate-ping"></div>
            </div>
          </div>
         
        </div>
      </div>
 
    </div>
  );
};

export default HeaderClock;