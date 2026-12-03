import React, { useEffect, useState, Fragment, useMemo } from 'react'
import UserTable from '../components/UserTable'
import { Listbox, ListboxButton, ListboxOptions, ListboxOption, Transition } from '@headlessui/react'
import {
  UsersRound,
  IndianRupee,
  ChevronDown,
  UserRoundCheckIcon,
  UsersRoundIcon,
} from "lucide-react";
import { useLocation } from 'react-router-dom';
import StaffContainer from '../components/StaffContainer';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useNavigate } from "react-router-dom";

const daysOptions = [
  { id: "30", label: "30 days" },
  { id: "60", label: "60 days" },
  { id: "90", label: "90 days" },
  { id: "180", label: "180 days" },
  { id: "365", label: "365 days" },
];

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const Usermanagement = () => {
  const query = useQuery();
  const status = query.get("status") || "";
  const title = useMemo(() => {
    if (status === "") return "All Users";
    if (status === "active") return "Verified Users";
    if (status === "inactive") return "Pending Renewal Users";
    return "Awaiting Approval Users";
  }, [status]);
  
  const [days, setDays] = useState("30");
  const[stats,setStats]=useState(null);
  const navigate = useNavigate();
  const fetchCounts = async () => {
    try{
      const res = await api.get("/user/counts")
      setStats(res.data)
    }
    catch(err){
      toast.error("Server error! Try again")
    }
  }
  
  useEffect(() => {
    fetchCounts()
  }, [])


  return (
    <div className="p-6">
      <div className="flex-1 overflow-y-auto p-2 xs:p-3 sm:p-4 md:p-6 bg-gray-100 rounded-xl">
        <h1 className="text-lg xs:text-xl sm:text-2xl font-bold">{title}</h1>

        {/* Welcome text + dropdown */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-2 gap-2 sm:gap-4">
          <p className="text-gray-600 font-medium text-xs xs:text-sm sm:text-base">
            Welcome back! Here's what's happening with your platform.
          </p>
          <div className="relative w-44 flex justify-end ">
            <Listbox value={days} onChange={setDays}>
              <div className="relative min-w-[121px]">
                <ListboxButton className="relative cursor-pointer rounded-lg min-w-[121px] bg-[rgb(var(--brand-primary))] py-2.5 pl-4 pr-10 text-left shadow-md focus:outline-none focus:ring-2 focus:ring-[#593004] sm:text-sm text-white font-medium">
                  <span>
                    {daysOptions.find(d => d.id === days)?.label}
                  </span>
                  <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <ChevronDown className="h-4 w-4 text-white" />
                  </span>
                </ListboxButton>

                <Transition
                  as={Fragment}
                  leave="transition ease-in duration-100"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <ListboxOptions
                    className="absolute z-50 mt-2 max-h-64 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                  >
                    {daysOptions.map((option) => (
                      <ListboxOption
                        key={option.id}
                        value={option.id}
                        className={({ active }) =>
                          `relative cursor-pointer select-none py-2 pl-4 pr-4 rounded-lg mx-1 
                          ${active ? 'bg-amber-100 text-[#593004]' : 'text-gray-700'}`
                        }
                      >
                        {({ selected }) => (
                          <span className={`${selected ? 'font-semibold text-[rgb(var(--brand-primary))]' : 'font-normal'}`}>
                            {option.label}
                          </span>
                        )}
                      </ListboxOption>
                    ))}
                  </ListboxOptions>
                </Transition>
              </div>
            </Listbox>
          </div>
        </div>
        <hr className="my-6 border-t border-gray-300 w-full" />

        <div className="w-full overflow-x-auto hide-scrollbar mb-7">
          <div className="flex gap-4 w-max">
            <div  onClick={() => navigate("/admin/usermanagement?status=active")} className="cursor-pointer"><StaffContainer title="Active Users" count={stats?.totalUsers || 0} subtitle={`Users active in last ${days} days`} persentage= {`+${stats?.active_users.increment?.[`day_${days}`] || 0}%`} icon={UsersRound} /></div>
            <div  onClick={() => navigate("/admin/usermanagement?status=new")} className="cursor-pointer"><StaffContainer title="Awaiting Approval" count={stats?.new_users.count || 0} subtitle="New user registrations" persentage={`+${stats?.new_users.increment[`day_${days}`] || 0}%`} icon={UserRoundCheckIcon}/> </div>
            <div  onClick={() => navigate("/admin/usermanagement?status=inactive")} className="cursor-pointer"><StaffContainer title="Disabled Users" count={stats?.inactive_users.count || 0} subtitle="Reduced from last" persentage={`-${stats?.inactive_users.decrement[`day_${days}`] || 0}%`} icon={UsersRoundIcon} color='red'/></div>
            <StaffContainer title="Total Revenue" count={`${stats?.revenue.amount[`day_${days}`] || 0}`}subtitle="Renewed franchises" persentage={`+${stats?.revenue.increment[`day_${days}`] || 0}%`} icon={IndianRupee} />
          </div>
        </div>
      </div>
      <UserTable userfilter={{ role: "user" }} paramStatus={status} />
    </div>
  )
}

export default Usermanagement
