import React, { useState } from 'react';
import StaffUserTable from '../components/StaffUserTable';

const StaffUsers = () => {
    const [activeStatus, setActiveStatus] = useState("");

    return (
        <div className="space-y-8 p-1">
            <div className="flex flex-col space-y-2">
                <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
                <p className="text-gray-500 text-sm font-medium">Manage and review franchise registrations</p>
            </div>

            {/* User List Section */}
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-800">
                        {activeStatus === "new" ? "Awaiting Approval" : activeStatus === "inactive" ? "Pending Renewal" : "All Users"}
                    </h3>
                    {activeStatus && (
                        <button 
                            onClick={() => setActiveStatus("")}
                            className="text-sm font-bold text-[rgb(var(--brand-primary))] hover:underline"
                        >
                            View All
                        </button>
                    )}
                 </div>
                 <StaffUserTable paramStatus={activeStatus} restrictToCurrentStaff />
             </div>
         </div>
     );
};

export default StaffUsers;
