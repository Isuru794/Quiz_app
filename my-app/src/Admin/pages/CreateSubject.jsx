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
import AddSubjectForm from "../components/AddSubject";
import { apiurl, token } from "../common/Http";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { ThemeContext } from "../../Student/context/ThemeContext";

export default function SubjectManagement() {
  const { theme } = useContext(ThemeContext);

  const [subjects, setSubjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${token()}`,
  };

  const fetchSubjects = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiurl}subjects`, { method: "GET", headers });
      if (!res.ok) throw new Error("Failed to fetch subjects");
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];
      setSubjects(list);
    } catch (err) {
      setError(err.message);
      toast.error(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAddOrUpdateSubject = async (formData) => {
    setError(null);
    try {
      const url =
        isEditMode && selectedSubject
          ? `${apiurl}subjects/${selectedSubject.id}`
          : `${apiurl}subjects`;

      const res = await fetch(url, {
        method: isEditMode && selectedSubject ? "PUT" : "POST",
        headers,
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to save subject");
      }

      toast.success(
        isEditMode ? "Subject updated successfully!" : "Subject added successfully!"
      );
      setShowForm(false);
      setIsEditMode(false);
      setSelectedSubject(null);
      await fetchSubjects();
    } catch (err) {
      setError(err.message);
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subject?")) return;
    try {
      const res = await fetch(`${apiurl}subjects/${id}`, { method: "DELETE", headers });
      if (!res.ok) throw new Error("Failed to delete subject");
      toast.success("Subject deleted successfully!");
      await fetchSubjects();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleEdit = (subject) => {
    setSelectedSubject(subject);
    setIsEditMode(true);
    setError(null);
    setShowForm(true);
  };

  const handleAddClick = () => {
    setShowForm(true);
    setIsEditMode(false);
    setSelectedSubject(null);
    setError(null);
  };

  const handleSort = () => setSortAsc(!sortAsc);

  const filteredSubjects = subjects
    .filter(
      (s) =>
        (s.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (s.code?.toLowerCase() || "").includes(searchTerm.toLowerCase())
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
      {/* Sidebar */}
      <Sidebar />

      <div className="flex-1 flex flex-col">
        {/* Top Nav */}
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
              <h1 className="text-3xl font-extrabold">Subject Management</h1>
              <button
                onClick={handleAddClick}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 transition px-5 py-2 rounded-full text-white font-semibold shadow-md"
              >
                <FaPlus /> Add Subject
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
                Loading subjects...
              </div>
            ) : filteredSubjects.length > 0 ? (
              <>
                {/* Desktop Table */}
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
                      {filteredSubjects.map((subject) => (
                        <tr
                          key={subject.id}
                          className={`transition ${
                            theme === "dark"
                              ? "hover:bg-gray-700"
                              : "hover:bg-indigo-50"
                          }`}
                        >
                          <td className="p-3 font-mono">{subject.code}</td>
                          <td className="p-3">{subject.name}</td>
                          <td className="p-3">{new Date(subject.created_at).toLocaleString()}</td>
                          <td className="p-3">{new Date(subject.updated_at).toLocaleString()}</td>
                          <td className="p-3 text-right flex justify-end gap-3">
                            <button
                              onClick={() => handleEdit(subject)}
                              className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200"
                              title="Edit"
                            >
                              <FaEdit size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(subject.id)}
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

                {/* Mobile Card View */}
                <div className="md:hidden flex flex-col gap-4">
                  {filteredSubjects.map((subject) => (
                    <div
                      key={subject.id}
                      className={`p-4 rounded-2xl shadow-md flex flex-col gap-2 ${
                        theme === "dark" ? "bg-gray-800" : "bg-white"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">{subject.code}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(subject)}
                            className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200"
                            title="Edit"
                          >
                            <FaEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(subject.id)}
                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                            title="Delete"
                          >
                            <FaTrash size={18} />
                          </button>
                        </div>
                      </div>
                      <div>Name: {subject.name}</div>
                      <div>Created: {new Date(subject.created_at).toLocaleString()}</div>
                      <div>Updated: {new Date(subject.updated_at).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-16 font-semibold text-gray-500">
                No subjects found
              </div>
            )}
          </div>

          {/* Modal Form */}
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
                  <AddSubjectForm
                    onAddSubject={handleAddOrUpdateSubject}
                    onCancel={() => setShowForm(false)}
                    initialData={selectedSubject}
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
