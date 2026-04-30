import React, { useEffect, useMemo, useRef, useState } from 'react';
import WelcomeStaff from '../components/WelcomeStaff';
import { UsersRound, IndianRupee, TrendingUp, TrendingDown, UserRoundCheck, RefreshCw } from 'lucide-react';
import StatCard from '../components/StatCard';
import StaffUserTable from '../components/StaffUserTable';
import api from '../../user/api/axios';
import { toast } from 'react-toastify';

const StaffDashboard = () => {
    const DASHBOARD_DAYS = 30;
    const [status, setStatus] = useState(null);
    const [totalFranchiseCount, setTotalFranchiseCount] = useState(0);
    const [loadingStatus, setLoadingStatus] = useState(true);
    const statsScrollRef = useRef(null);
    const statsDragRef = useRef({ isDown: false, startX: 0, scrollLeft: 0, pointerId: null });

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                setLoadingStatus(true);
                const userId = localStorage.getItem("userId");
                if (!userId) {
                    toast.error("User ID not found. Please login again.");
                    setStatus(null);
                    setTotalFranchiseCount(0);
                    return;
                }

                const [periodRes, allTimeRes] = await Promise.all([
                    api.get("/staff/bdo-stats", { params: { bdo: userId, days: DASHBOARD_DAYS } }),
                    api.get("/staff/bdo-stats", { params: { bdo: userId } }),
                ]);

                if (periodRes.data?.success) {
                    setStatus(periodRes.data.stats);
                } else {
                    setStatus(null);
                }

                if (allTimeRes.data?.success) {
                    setTotalFranchiseCount(allTimeRes.data.stats?.newFranchise?.count || 0);
                } else {
                    setTotalFranchiseCount(0);
                }
            } catch (err) {
                setStatus(null);
                setTotalFranchiseCount(0);
                toast.error(err.response?.data?.message || err.message || "Failed to load dashboard stats");
            } finally {
                setLoadingStatus(false);
            }
        };

        fetchStatus();
    }, []);

    const parsePercentNumber = (value) => {
        if (value === null || value === undefined) return undefined;
        if (typeof value === "number") return value;
        if (typeof value === "string") {
            const num = Number.parseFloat(value.replace("%", ""));
            return Number.isFinite(num) ? num : undefined;
        }
        return undefined;
    };

    const stats = useMemo(() => {
        const safe = status || {};
        const momRevenueValue = safe?.momRevenue?.count || 0;
        return [
            {
                label: "Total Franchise",
                value: totalFranchiseCount,
                increment: parsePercentNumber(safe?.newFranchise?.percentage),
                icon: <UsersRound />,
                note: `Total users under you`,
                color: "green"
            },
            {
                label: "Total Revenue",
                value: safe?.totalRevenue?.count || 0,
                increment: parsePercentNumber(safe?.totalRevenue?.percentage),
                icon: <IndianRupee />,
                note: `Total revenue in last ${DASHBOARD_DAYS} days`,
                color: "green",
                prefix: "₹"
            },
            {
                label: "MOM Revenue",
                value: momRevenueValue,
                increment: parsePercentNumber(safe?.momRevenue?.percentage),
                icon: momRevenueValue < 0 ? <TrendingDown /> : <TrendingUp />,
                note: "Last period vs current period revenue",
                color: momRevenueValue < 0 ? "red" : "green",
                prefix: "₹"
            },
            {
                label: "Awaiting Approval",
                value: safe?.awaitingApproval?.count || 0,
                increment: parsePercentNumber(safe?.awaitingApproval?.percentage),
                icon: <UserRoundCheck />,
                note: "New user registrations",
                color: "blue"
            },
            {
                label: "Renewal",
                value: safe?.renewal?.count || 0,
                increment: parsePercentNumber(safe?.renewal?.percentage),
                icon: <RefreshCw />,
                note: `Renewals in last ${DASHBOARD_DAYS} days`,
                color: "green"
            }
        ];
    }, [status, totalFranchiseCount]);

    const handleStatsWheel = (e) => {
        const el = statsScrollRef.current;
        if (!el) return;
        if (e.deltaY === 0) return;
        el.scrollLeft += e.deltaY;
    };

    const handleStatsPointerDown = (e) => {
        const el = statsScrollRef.current;
        if (!el) return;
        if (e.button !== undefined && e.button !== 0) return; // left click only (mouse)
        statsDragRef.current.isDown = true;
        statsDragRef.current.startX = e.clientX;
        statsDragRef.current.scrollLeft = el.scrollLeft;
        statsDragRef.current.pointerId = e.pointerId ?? null;
        if (e.pointerId !== undefined) el.setPointerCapture?.(e.pointerId);
    };

    const handleStatsPointerMove = (e) => {
        const el = statsScrollRef.current;
        if (!el) return;
        if (!statsDragRef.current.isDown) return;
        const dx = e.clientX - statsDragRef.current.startX;
        el.scrollLeft = statsDragRef.current.scrollLeft - dx;
    };

    const handleStatsPointerUp = (e) => {
        const el = statsScrollRef.current;
        if (!el) return;
        if (e.pointerId !== undefined && statsDragRef.current.pointerId === e.pointerId) {
            el.releasePointerCapture?.(e.pointerId);
        }
        statsDragRef.current.isDown = false;
        statsDragRef.current.pointerId = null;
    };

    return (
        <div className="space-y-8 p-1">
            {/* Welcome Card Section */}
            <section>
                <WelcomeStaff />
            </section>

            {/* Stats Grid */}
            <div
                ref={statsScrollRef}
                onWheel={handleStatsWheel}
                onPointerDown={handleStatsPointerDown}
                onPointerMove={handleStatsPointerMove}
                onPointerUp={handleStatsPointerUp}
                onPointerCancel={handleStatsPointerUp}
                onPointerLeave={handleStatsPointerUp}
                className="grid grid-flow-col auto-cols-[75%] sm:auto-cols-[45%] md:auto-cols-[30%] lg:auto-cols-[22%] gap-4 items-stretch overflow-x-hidden hover:overflow-x-auto hide-scrollbar pb-1 cursor-grab active:cursor-grabbing touch-pan-x select-none px-4"
            >
                {loadingStatus
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <div
                            key={i}
                            className="bg-white p-5 rounded-2xl shadow-md border border-gray-200 ring-1 ring-gray-100 animate-pulse h-full"
                        >
                            <div className="h-4 bg-gray-200 rounded w-2/3" />
                            <div className="mt-4 h-8 bg-gray-200 rounded w-1/2" />
                            <div className="mt-6 h-3 bg-gray-200 rounded w-full" />
                        </div>
                    ))
                    : stats.map((stat, index) => (
                        <div key={index} className="h-full">
                            <StatCard {...stat} />
                        </div>
                    ))}
            </div>

            {/* Users Table (same as admin-style listing) */}
            <section className="space-y-4 px-4">
                <div className="flex flex-col space-y-1">
                    <h2 className="text-lg font-bold text-gray-800">All Users</h2>
                    <p className="text-gray-500 text-sm font-medium">Complete franchise list</p>
                </div>
                <StaffUserTable restrictToCurrentStaff={true} />
            </section>
        </div>
    );
};

export default StaffDashboard;
