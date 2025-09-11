import { useState, useEffect, useContext } from "react";
import { FaBuilding } from "react-icons/fa";
import { ThemeContext } from "../../Student/context/ThemeContext";

export default function AddFacultyForm({ onAddFaculty, onCancel, initialData, isEditMode, error, setError }) {
  const { theme } = useContext(ThemeContext);

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    code: initialData?.code || ""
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
    setError(null);

    if (!formData.name.trim() || !formData.code.trim()) {
      setError('Name and code are required');
      setIsSubmitting(false);
      return;
    }

    try {
      await onAddFaculty(formData);
      if (!isEditMode) setFormData({ name: "", code: "" });
    } catch {
      setError('Something went wrong!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className={`shadow-xl rounded-2xl p-6 max-w-md mx-auto space-y-5 transition ${
        theme === "dark" ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"
      }`}
      onSubmit={handleSubmit}
    >
      <h2 className="text-2xl font-semibold">
        {isEditMode ? "Update Faculty" : "Add New Faculty"}
      </h2>

      {error && (
        <div className={`p-3 rounded-xl text-sm ${
          theme === "dark" ? "bg-red-700 bg-opacity-30 text-red-100" : "bg-red-50 text-red-700"
        }`}>
          {error}
        </div>
      )}

      <div className="relative">
        <FaBuilding className={`absolute left-3 top-1/2 transform -translate-y-1/2 transition ${theme === "dark" ? "text-gray-400" : "text-gray-400"}`} />
        <input
          type="text"
          name="code"
          value={formData.code}
          onChange={handleChange}
          placeholder="Faculty Code"
          className={`w-full pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 transition ${
            theme === "dark"
              ? "bg-gray-700 text-gray-100 border border-gray-600 focus:ring-blue-400"
              : "bg-white text-gray-900 border border-gray-300 focus:ring-blue-400"
          }`}
        />
      </div>

      <div className="relative">
        <FaBuilding className={`absolute left-3 top-1/2 transform -translate-y-1/2 transition ${theme === "dark" ? "text-gray-400" : "text-gray-400"}`} />
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Faculty Name"
          className={`w-full pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 transition ${
            theme === "dark"
              ? "bg-gray-700 text-gray-100 border border-gray-600 focus:ring-blue-400"
              : "bg-white text-gray-900 border border-gray-300 focus:ring-blue-400"
          }`}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className={`px-5 py-2 rounded-xl transition ${
            theme === "dark"
              ? "bg-gray-700 hover:bg-gray-600 text-gray-100"
              : "bg-gray-100 hover:bg-gray-200 text-gray-900"
          }`}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white flex items-center justify-center gap-2 hover:from-blue-600 hover:to-blue-700 transition"
        >
          {isSubmitting && <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5"></span>}
          {isEditMode ? "Update Faculty" : "Add Faculty"}
        </button>
      </div>
    </form>
  );
}
