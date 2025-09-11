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
import AddTeacherForm from "../components/AddTeacher";
import { apiurl, token } from "../common/Http";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { ThemeContext } from "../../Student/context/ThemeContext";

export default function TeacherManagement() {
  const { theme } = useContext(ThemeContext);

  const [teachers, setTeachers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);

  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${token()}`,
  };

  const fetchTeachers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiurl}teachers`, { method: "GET", headers });
      if (!res.ok) throw new Error("Failed to fetch teachers");
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];
      setTeachers(list);
    } catch (err) {
      setError(err.message);
      toast.error(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleAddOrUpdateTeacher = async (formData) => {
    setError(null);
    try {
      const url =
        isEditMode && selectedTeacher
          ? `${apiurl}teachers/${selectedTeacher.id}`
          : `${apiurl}teachers`;

      const res = await fetch(url, {
        method: isEditMode && selectedTeacher ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to save teacher");
      }

      toast.success(
        isEditMode
          ? "Teacher updated successfully!"
          : "Teacher added successfully!"
      );
      setShowForm(false);
      setIsEditMode(false);
      setSelectedTeacher(null);
      await fetchTeachers();
    } catch (err) {
      setError(err.message);
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) return;
    try {
      const res = await fetch(`${apiurl}teachers/${id}`, {
        method: "DELETE",
        headers,
      });
      if (!res.ok) throw new Error("Failed to delete teacher");
      toast.success("Teacher deleted successfully!");
      await fetchTeachers();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleEdit = (teacher) => {
    setSelectedTeacher(teacher);
    setIsEditMode(true);
    setError(null);
    setShowForm(true);
  };

  const handleAddClick = () => {
    setShowForm(true);
    setIsEditMode(false);
    setSelectedTeacher(null);
    setError(null);
  };

  const handleSort = () => setSortAsc(!sortAsc);

  const filteredTeachers = teachers
    .filter(
      (t) =>
        (t.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (t.email?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (t.phone?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const nameA = (a.name || "").toUpperCase();
      const nameB = (b.name || "").toUpperCase();
      return sortAsc ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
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
              <h1 className="text-3xl font-extrabold">Teacher Management</h1>
              <button
                onClick={handleAddClick}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 transition px-5 py-2 rounded-full text-white font-semibold shadow-md"
              >
                <FaPlus /> Add Teacher
              </button>
            </div>

            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              className={`w-full rounded-full p-3 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                theme === "dark"
                  ? "bg-gray-700 text-gray-100 border border-gray-600"
                  : "bg-white text-gray-700 border border-gray-300"
              }`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {isLoading ? (
              <div className="text-center py-12 font-semibold text-lg">
                Loading teachers...
              </div>
            ) : filteredTeachers.length > 0 ? (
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
                          : "bg-blue-50 text-blue-700"
                      }
                    >
                      <tr>
                        <th className="p-3 text-left cursor-pointer" onClick={handleSort}>
                          <div className="flex items-center gap-2">
                            Name {sortAsc ? <FaSortUp /> : <FaSortDown />}
                          </div>
                        </th>
                        <th className="p-3 text-left">Email</th>
                        <th className="p-3 text-left">Phone</th>
                        <th className="p-3 text-left">Created At</th>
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
                      {filteredTeachers.map((teacher) => (
                        <tr
                          key={teacher.id}
                          className={`transition ${
                            theme === "dark"
                              ? "hover:bg-gray-700"
                              : "hover:bg-blue-50"
                          }`}
                        >
                          <td className="p-3 font-medium">{teacher.name}</td>
                          <td className="p-3">{teacher.email}</td>
                          <td className="p-3">{teacher.phone}</td>
                          <td className="p-3">
                            {new Date(teacher.created_at).toLocaleDateString()}
                          </td>
                          <td className="p-3 text-right flex justify-end gap-3">
                            <button
                              onClick={() => handleEdit(teacher)}
                              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                              title="Edit"
                            >
                              <FaEdit size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(teacher.id)}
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
                  {filteredTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className={`p-4 rounded-2xl shadow-md flex flex-col gap-2 ${
                        theme === "dark" ? "bg-gray-800" : "bg-white"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">{teacher.name}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(teacher)}
                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                            title="Edit"
                          >
                            <FaEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(teacher.id)}
                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                            title="Delete"
                          >
                            <FaTrash size={18} />
                          </button>
                        </div>
                      </div>
                      <div>Email: {teacher.email}</div>
                      <div>Phone: {teacher.phone}</div>
                      <div>Created At: {new Date(teacher.created_at).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-16 font-semibold">No teachers found</div>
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
                  <AddTeacherForm
                    initialData={selectedTeacher}
                    onAddTeacher={handleAddOrUpdateTeacher}
                    onCancel={() => setShowForm(false)}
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
