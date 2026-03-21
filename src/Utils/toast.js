// Simple toast notification utility
export const showToast = (message, type = "success") => {
  const toast = document.createElement("div");
  toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 
    ${type === "success" ? "bg-green-600" : "bg-red-600"} text-white`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
};