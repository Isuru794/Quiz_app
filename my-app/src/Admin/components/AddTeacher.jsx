import { useState, useEffect, useContext } from "react";
import { FaUserTie, FaEnvelope, FaPhone, FaLock } from "react-icons/fa";
import { ThemeContext } from "../../Student/context/ThemeContext"; // ✅ adjust if needed

export default function AddTeacherForm({ onAddTeacher, onCancel, initialData, isEditMode, error, setError }) {
  const { theme } = useContext(ThemeContext); // "light" or "dark"

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    password: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { setError(null); }, [setError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!formData.name || !formData.email || !formData.phone || (!isEditMode && !formData.password)) {
      setError("All required fields must be filled");
      setIsSubmitting(false);
      return;
    }

    try {
      await onAddTeacher(formData);
      if (!isEditMode) setFormData({ name: "", email: "", phone: "", password: "" });
    } catch {
      setError("Something went wrong!");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Classes for dark/light mode
  const inputClass = theme === "dark" 
    ? "w-full pl-10 pr-4 py-3 border rounded-xl bg-gray-700 text-gray-100 placeholder-gray-400 focus:ring-blue-400 focus:outline-none transition" 
    : "w-full pl-10 pr-4 py-3 border rounded-xl bg-white text-gray-900 placeholder-gray-400 focus:ring-blue-400 focus:outline-none transition";

  const cancelClass = theme === "dark"
    ? "px-5 py-2 rounded-xl bg-gray-600 hover:bg-gray-500 text-gray-100 transition"
    : "px-5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 transition";

  const formBg = theme === "dark" ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900";

  return (
    <form className={`shadow-xl rounded-2xl p-6 max-w-md mx-auto space-y-5 transition ${formBg}`} onSubmit={handleSubmit}>
      <h2 className="text-2xl font-semibold">{isEditMode ? "Update Teacher" : "Add New Teacher"}</h2>
      {error && <div className="p-2 bg-red-50 text-red-700 rounded-xl text-sm">{error}</div>}

      {/* Name */}
      <div className="relative">
        <FaUserTie className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Full Name"
          className={inputClass} />
      </div>

      {/* Email */}
      <div className="relative">
        <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email"
          className={inputClass} />
      </div>

      {/* Phone */}
      <div className="relative">
        <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone"
          className={inputClass} />
      </div>

      {/* Password */}
      <div className="relative">
        <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder={isEditMode ? "Leave blank to keep password" : "Password"}
          className={inputClass} />
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={onCancel} className={cancelClass}>Cancel</button>
        <button type="submit" disabled={isSubmitting} className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white flex items-center justify-center gap-2 hover:from-blue-600 hover:to-blue-700 transition">
          {isSubmitting && <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5"></span>}
          {isEditMode ? "Update Teacher" : "Add Teacher"}
        </button>
      </div>
    </form>
  );
}
