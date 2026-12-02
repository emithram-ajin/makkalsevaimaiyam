import React, { Fragment, useState } from "react";
import { Dialog, Transition, TransitionChild } from "@headlessui/react";
import { X } from "lucide-react";
import Manuallyform from "./Manuallyform";
import Importform from "./Importform";

const NewUserModal = ({ isOpen, onClose }) => {
    const [activeTab, setActiveTab] = useState("manually");

    return (
        <Transition show={isOpen} as={Fragment}>
            <Dialog onClose={onClose} className="relative z-[100]">
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#b8cecd] rounded-xl shadow-2xl pt-11 transition-all">
                                {/* Close Button */}
                                <div className="absolute top-4 right-4">
                                    <button
                                        onClick={onClose}
                                        className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-gray-800 transition-colors cursor-pointer"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="p-6 pt-0">
                                    <div className="mb-8 text-center">
                                        <h2 className="text-2xl font-bold text-gray-800">
                                            Makkal Sevai Maiyam Franchise Registration
                                        </h2>
                                        <p className="text-gray-600 mt-1">
                                            Please fill in all the required information to complete the registration
                                        </p>
                                    </div>

                                    <div className="bg-white rounded-xl sm:rounded-2xl shadow-md w-full p-4 sm:p-6 lg:p-8">
                                        {/* Tabs - Replicating Admin Style */}
                                        <div className="flex justify-center items-center mb-6 border-b border-gray-200">
                                            <button
                                                onClick={() => setActiveTab("manually")}
                                                className={`px-8 py-2 font-medium text-sm sm:text-base transition-all cursor-pointer ${
                                                    activeTab === "manually"
                                                        ? "text-teal-600 border-b-2 border-teal-600"
                                                        : "text-gray-500 hover:text-gray-700"
                                                }`}
                                            >
                                                Manually
                                            </button>
                                            <button
                                                onClick={() => setActiveTab("import")}
                                                className={`px-8 py-2 font-medium text-sm sm:text-base transition-all cursor-pointer ${
                                                    activeTab === "import"
                                                        ? "text-teal-600 border-b-2 border-teal-600"
                                                        : "text-gray-500 hover:text-gray-700"
                                                }`}
                                            >
                                                Import CSV
                                            </button>
                                        </div>

                                        {activeTab === "manually" ? (
                                            <Manuallyform 
                                                editMode={false} 
                                                closefn={onClose} 
                                            />
                                        ) : (
                                            <Importform />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

export default NewUserModal;

