import React from "react";
import ClipLoader from "react-spinners/ClipLoader";
import Swal from "sweetalert2";

export function Loading1() {
    return (
        <div className="flex items-center justify-center h-64">
            <ClipLoader color="rgb(var(--brand-primary))" size={50} />
        </div>
    );
}

export async function Confirm1({
  title = "Are you sure?",
  message = "You won’t be able to revert this!",
  confirmText = "Yes",
  cancelText = "Cancel",
  confirmColor = "#ef4444", // Tailwind red-500
} = {}) {
  const result = await Swal.fire({
        title,
        text: message,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: confirmColor,
        cancelButtonColor: "#3085d6",
        confirmButtonText: confirmText,
        cancelButtonText: cancelText,
        customClass: {
          popup: 'rounded-3xl',
          confirmButton: 'rounded-xl px-6 py-2 font-bold',
          cancelButton: 'rounded-xl px-6 py-2 font-bold'
        }
    });
    return result.isConfirmed;
}

export async function ConfirmSuccess({
  title = "Success Action",
  message = "Do you want to continue?",
  confirmText = "Yes",
  cancelText = "No",
  confirmColor = "#10b981", // Tailwind emerald-500
} = {}) {
  const result = await Swal.fire({
    title,
    text: message,
    icon: "success",
    showCancelButton: true,
    confirmButtonColor: confirmColor,
    cancelButtonColor: "#ef4444",
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    customClass: {
      popup: 'rounded-3xl',
      confirmButton: 'rounded-xl px-6 py-2 font-bold',
      cancelButton: 'rounded-xl px-6 py-2 font-bold'
    }
  });
  return result.isConfirmed;
}
