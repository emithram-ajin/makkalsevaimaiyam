import React from 'react';
import CountUp from 'react-countup';

const StatCard = ({ label, value, increment, icon, note, color = "green", prefix = "" }) => {
    const accent =
        color === "green"
            ? { bg: "bg-green-50", fg: "text-green-600" }
            : color === "blue"
            ? { bg: "bg-blue-50", fg: "text-blue-600" }
            : { bg: "bg-red-50", fg: "text-red-600" };

    return (
    <div className="bg-white p-5 rounded-2xl shadow-md border border-gray-200 ring-1 ring-gray-100 hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full">
        <div className="flex justify-between items-start gap-4">
            <div className="space-y-3 min-w-0">
                <p className="text-gray-500 text-sm font-medium">{label}</p>
                <div className="flex items-center gap-3">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
                        {prefix}
                        <CountUp end={value} duration={2} separator="," />
                    </h2>
                    {increment !== undefined && (
                        <div className={`px-2 py-1 rounded-full text-[10px] font-bold flex items-center ${accent.bg} ${accent.fg}`}>
                            {increment > 0 ? `+${increment}` : increment}%
                        </div>
                    )}
                </div>
            </div>
            <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden ${accent.bg}`}>
                {React.cloneElement(icon, {
                    className: `w-5 h-5 ${accent.fg}`
                })}
            </div>
        </div>

        <div className="mt-4">
            <p className="text-gray-400 text-[11px] font-medium leading-tight">
                {note}
            </p>
        </div>
    </div>
);
};

export default StatCard;
