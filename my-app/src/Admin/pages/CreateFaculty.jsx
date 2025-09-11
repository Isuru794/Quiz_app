import { useState, useEffect, useContext } from "react";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaSortUp,
  FaSortDown,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AddFacultyForm from "../components/AddFaculty";
import { apiurl, token } from "../common/Http";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { ThemeContext } from "../../Student/context/ThemeContext";

export default function FacultyManagement() {
  const { theme } = useContext(ThemeContext);

  const [faculties, setFaculties] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${token()}`,
  };

  const fetchFaculties = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiurl}faculties`, { method: "GET", headers });
      if (!res.ok) throw new Error("Failed to fetch faculties");
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];
      setFaculties(list);
    } catch (err) {
      setError(err.message);
      toast.error(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculties();
  }, []);

  const handleAddOrUpdateFaculty = async (formData) => {
    setError(null);
    try {
      const url =
        isEditMode && selectedFaculty
          ? `${apiurl}faculties/${selectedFaculty.id}`
          : `${apiurl}faculties`;

      const res = await fetch(url, {
        method: isEditMode && selectedFaculty ? "PUT" : "POST",
        headers,
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to save faculty");
      }

      toast.success(
        isEditMode
          ? "Faculty updated successfully!"
          : "Faculty added successfully!"
      );
      setShowForm(false);
      setIsEditMode(false);
      setSelectedFaculty(null);
      await fetchFaculties();
    } catch (err) {
      setError(err.message);
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this faculty?")) return;
    try {
      const res = await fetch(`${apiurl}faculties/${id}`, { method: "DELETE", headers });
      if (!res.ok) throw new Error("Failed to delete faculty");
      toast.success("Faculty deleted successfully!");
      await fetchFaculties();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleEdit = (faculty) => {
    setSelectedFaculty(faculty);
    setIsEditMode(true);
    setError(null);
    setShowForm(true);
  };

  const handleAddClick = () => {
    setShowForm(true);
    setIsEditMode(false);
    setSelectedFaculty(null);
    setError(null);
  };

  const handleSort = () => setSortAsc(!sortAsc);

  const filteredFaculties = faculties
    .filter(
      (f) =>
        (f.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (f.code?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const codeA = (a.code || "").toUpperCase();
      const codeB = (b.code || "").toUpperCase();
      return sortAsc ? codeA.localeCompare(codeB) : codeB.localeCompare(codeA);
    });

  return (
    <div
      className={`flex min-h-screen ${
        theme === "dark"
          ? "bg-gray-900 text-gray-100"
          : "bg-gradient-to-b from-gray-100 to-white text-gray-900"
      }`}
    >
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <TopNav />

        <main className="flex-1 p-6">
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar
            closeOnClick
            pauseOnHover
            draggable
          />

          <div
            className={`max-w-6xl mx-auto shadow-xl rounded-2xl p-6 ${
              theme === "dark" ? "bg-gray-800" : "bg-white"
            }`}
          >
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-extrabold">Faculty Management</h1>
              <button
                onClick={handleAddClick}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 transition px-5 py-2 rounded-full text-white font-semibold shadow-md"
              >
                <FaPlus /> Add Faculty
              </button>
            </div>

            <input
              type="text"
              placeholder="Search by code or name..."
              className={`w-full rounded-full p-3 mb-6 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                theme === "dark"
                  ? "bg-gray-700 text-gray-100 border border-gray-600"
                  : "bg-white text-gray-700 border border-gray-300"
              }`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {isLoading ? (
              <div className="text-center py-12 font-semibold text-lg text-indigo-600">
                Loading faculties...
              </div>
            ) : filteredFaculties.length > 0 ? (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table
                    className={`min-w-full border-collapse text-sm rounded-lg overflow-hidden ${
                      theme === "dark"
                        ? "border border-gray-700 divide-y divide-gray-700"
                        : "border border-gray-200 divide-y divide-gray-200"
                    }`}
                  >
                    <thead
                      className={
                        theme === "dark"
                          ? "bg-gray-700 text-gray-200"
                          : "bg-indigo-50 text-indigo-700"
                      }
                    >
                      <tr>
                        <th
                          className="p-3 text-left cursor-pointer flex items-center gap-2"
                          onClick={handleSort}
                        >
                          Code {sortAsc ? <FaSortUp /> : <FaSortDown />}
                        </th>
                        <th className="p-3 text-left">Name</th>
                        <th className="p-3 text-left">Created At</th>
                        <th className="p-3 text-left">Updated At</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody
                      className={
                        theme === "dark"
                          ? "divide-y divide-gray-700"
                          : "divide-y divide-gray-200"
                      }
                    >
                      {filteredFaculties.map((faculty) => (
                        <tr
                          key={faculty.id}
                          className={`transition ${
                            theme === "dark"
                              ? "hover:bg-gray-700"
                              : "hover:bg-indigo-50"
                          }`}
                        >
                          <td className="p-3 font-mono">{faculty.code}</td>
                          <td className="p-3">{faculty.name}</td>
                          <td className="p-3">{new Date(faculty.created_at).toLocaleString()}</td>
                          <td className="p-3">{new Date(faculty.updated_at).toLocaleString()}</td>
                          <td className="p-3 text-right flex justify-end gap-3">
                            <button
                              onClick={() => handleEdit(faculty)}
                              className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200"
                              title="Edit"
                            >
                              <FaEdit size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(faculty.id)}
                              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                              title="Delete"
                            >
                              <FaTrash size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="md:hidden flex flex-col gap-4">
                  {filteredFaculties.map((faculty) => (
                    <div
                      key={faculty.id}
                      className={`p-4 rounded-2xl shadow-md flex flex-col gap-2 ${
                        theme === "dark" ? "bg-gray-800" : "bg-white"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">{faculty.code}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(faculty)}
                            className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200"
                            title="Edit"
                          >
                            <FaEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(faculty.id)}
                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                            title="Delete"
                          >
                            <FaTrash size={18} />
                          </button>
                        </div>
                      </div>
                      <div>Name: {faculty.name}</div>
                      <div>Created: {new Date(faculty.created_at).toLocaleString()}</div>
                      <div>Updated: {new Date(faculty.updated_at).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-16 font-semibold text-gray-500">
                No faculties found
              </div>
            )}
          </div>

          <AnimatePresence>
            {showForm && (
              <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowForm(false)}
              >
                <motion.div
                  className={`rounded-2xl shadow-2xl p-6 w-full max-w-lg mx-4 overflow-y-auto max-h-[90vh] ${
                    theme === "dark" ? "bg-gray-800 text-gray-100" : "bg-white"
                  }`}
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <AddFacultyForm
                    onAddFaculty={handleAddOrUpdateFaculty}
                    onCancel={() => setShowForm(false)}
                    initialData={selectedFaculty}
                    isEditMode={isEditMode}
                    error={error}
                    setError={setError}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
