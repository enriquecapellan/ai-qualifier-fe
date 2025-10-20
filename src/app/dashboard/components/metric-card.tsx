import React from "react";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: "blue" | "green" | "yellow" | "red";
  className?: string;
}

export function MetricCard({
  title,
  value,
  icon,
  color,
  className = "",
}: MetricCardProps) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    yellow: "bg-yellow-50 text-yellow-600",
    red: "bg-red-50 text-red-600",
  };

  const iconBgClasses = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    red: "bg-red-500",
  };

  const valueClasses = {
    blue: "text-blue-900",
    green: "text-green-900",
    yellow: "text-yellow-900",
    red: "text-red-900",
  };

  return (
    <div className={`${colorClasses[color]} rounded-lg p-6 ${className}`}>
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div
            className={`w-8 h-8 ${iconBgClasses[color]} rounded-md flex items-center justify-center`}
          >
            <span className="text-white text-sm font-bold">{icon}</span>
          </div>
        </div>
        <div className="ml-4">
          <p className={`text-sm font-medium ${colorClasses[color]}`}>
            {title}
          </p>
          <p className={`text-2xl font-bold ${valueClasses[color]}`}>{value}</p>
        </div>
      </div>
    </div>
  );
}
