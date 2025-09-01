"use client";

import { useState, useEffect } from "react";
import { TimerIcon } from "lucide-react";

const calculateTimeLeft = () => {
  const now = new Date();
  const nextWednesday = new Date(now);
  nextWednesday.setUTCDate(now.getUTCDate() + ((3 - now.getUTCDay() + 7) % 7));
  nextWednesday.setUTCHours(0, 0, 0, 0);

  if (nextWednesday.getTime() < now.getTime()) {
    nextWednesday.setUTCDate(nextWednesday.getUTCDate() + 7);
  }

  const difference = nextWednesday.getTime() - now.getTime();
  let timeLeft = {};

  if (difference > 0) {
    timeLeft = {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  }

  return timeLeft;
};

type TimeLeft = {
    days?: number;
    hours?: number;
    minutes?: number;
    seconds?: number;
}

export default function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({});

  useEffect(() => {
    // Set initial value on client mount to avoid hydration mismatch
    setTimeLeft(calculateTimeLeft());
    
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const timerComponents = Object.entries(timeLeft).map(([interval, value]) => (
    <div key={interval} className="flex flex-col items-center">
      <span className="text-2xl md:text-3xl font-bold text-primary tabular-nums">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-xs text-muted-foreground uppercase tracking-wider">{interval}</span>
    </div>
  ));

  return (
    <div className="flex flex-col items-center justify-center space-y-2">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <TimerIcon className="h-5 w-5 text-primary" />
        <span>Next Team Reset In</span>
      </div>
      <div className="flex space-x-4 md:space-x-6">
        {timerComponents.length ? timerComponents : <p className="text-lg">Calculating...</p>}
      </div>
    </div>
  );
}
