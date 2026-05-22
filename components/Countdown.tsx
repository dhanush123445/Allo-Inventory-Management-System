"use client";

import { useEffect, useState } from "react";

export default function Countdown({
  expiresAt,
}: {
  expiresAt: string;
}) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      const diff =
        new Date(expiresAt).getTime() - Date.now();

      if (diff <= 0) {
        setTimeLeft("Expired");
        clearInterval(interval);
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      setTimeLeft(
        `${minutes}:${seconds
          .toString()
          .padStart(2, "0")}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  return (
    <div className="bg-yellow-400 text-black font-bold text-2xl px-6 py-4 rounded-2xl shadow-lg text-center">
      ⏳ Time Remaining: {timeLeft}
    </div>
  );
}