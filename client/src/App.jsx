import React, { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import CoursesView from './components/CoursesView';
import CourseDetailView from './components/CourseDetailView';
import TasksView from './components/TasksView';
import MaterialsView from './components/MaterialsView';
import CalendarView from './components/CalendarView';
import CourseModal from './components/CourseModal';
import TaskModal from './components/TaskModal';
import MaterialModal from './components/MaterialModal';
import BackupModal from './components/BackupModal';
import ReminderToast from './components/ReminderToast';

import {
  getCourses, getCourse, createCourse, updateCourse, deleteCourse,
  getTasks, createTask, updateTask, updateTaskStatus, toggleTaskMemberChecklist, deleteTask,
  getMaterials, createMaterial, updateMaterial, deleteMaterial,
  getDashboardData
} from './services/api';
import { getReminderGroups } from './utils/helpers';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, courses, tasks, materials, calendar
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Data State
  const [courses, setCourses] = useState([]);
  const [currentCourseDetail, setCurrentCourseDetail] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskModalDefaultCourseId, setTaskModalDefaultCourseId] = useState('');

  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [materialModalDefaultCourseId, setMaterialModalDefaultCourseId] = useState('');

  const [backupModalOpen, setBackupModalOpen] = useState(false);

  // Pengingat: render ulang tiap menit agar warna & sisa waktu selalu terbaru
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  // Popup pengingat di dalam halaman untuk tugas terlewat / mendesak (< 24 jam)
  const [toast, setToast] = useState(null);
  const notifiedRef = useRef(new Set());

  useEffect(() => {
    if (!tasks.length) return;
    const groups = getReminderGroups(tasks);
    const alerting = [...groups.overdue, ...groups.urgent];
    const fresh = alerting.filter(({ task, alert }) => !notifiedRef.current.has(task.id + ':' + alert.level));
    if (fresh.length === 0) return;
    fresh.forEach(({ task, alert }) => notifiedRef.current.add(task.id + ':' + alert.level));

    const overdueCount = fresh.filter(({ alert }) => alert.level === 'overdue').length;
    setToast({
      id: Date.now(),
      overdueCount,
      title: overdueCount > 0
        ? `${fresh.length} tugas belum selesai & perlu segera dikerjakan`
        : `${fresh.length} tugas deadline-nya kurang dari 24 jam`,
      items: fresh.map(({ task, alert }) => ({ id: task.id, title: task.title, label: alert.label }))
    });
  }, [tasks, tick]);

  // Load all data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [coursesRes, tasksRes, materialsRes, dashRes] = await Promise.all([
        getCourses(),
        getTasks(),
        getMaterials(),
        getDashboardData()
      ]);
      setCourses(coursesRes);
      setTasks(tasksRes);
      setMaterials(materialsRes);
      setDashboardData(dashRes);

      // If viewing a single course, refresh its detail
      if (selectedCourseId) {
        try {
          const detail = await getCourse(selectedCourseId);
          setCurrentCourseDetail(detail);
        } catch (_) {
          setSelectedCourseId(null);
        }
      }
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCourseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // When selectedCourseId changes, fetch detailed course info
  useEffect(() => {
    if (selectedCourseId) {
      getCourse(selectedCourseId)
        .then((data) => setCurrentCourseDetail(data))
        .catch(() => setSelectedCourseId(null));
    } else {
      setCurrentCourseDetail(null);
    }
  }, [selectedCourseId]);

  // Course Handlers
  const handleOpenCourseModal = (course = null) => {
    setEditingCourse(course);
    setCourseModalOpen(true);
  };

  const handleSaveCourse = async (formData) => {
    if (editingCourse) {
      await updateCourse(editingCourse.id, formData);
    } else {
      const created = await createCourse(formData);
      setSelectedCourseId(created.id);
    }
    await loadData();
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Yakin ingin menghapus mata kuliah ini beserta seluruh tugas & materinya?')) {
      await deleteCourse(courseId);
      if (selectedCourseId === courseId) {
        setSelectedCourseId(null);
      }
      await loadData();
    }
  };

  // Task Handlers
  const handleOpenTaskModal = (courseId = null, task = null) => {
    setEditingTask(task);
    setTaskModalDefaultCourseId(courseId || selectedCourseId || (courses[0]?.id || ''));
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (formData) => {
    if (editingTask) {
      await updateTask(editingTask.id, formData);
    } else {
      await createTask(formData);
    }
    await loadData();
  };

  const handleToggleTaskStatus = async (taskId, newStatus) => {
    await updateTaskStatus(taskId, newStatus);
    await loadData();
  };

  const handleToggleMemberChecklist = async (taskId, memberId) => {
    await toggleTaskMemberChecklist(taskId, memberId);
    await loadData();
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Yakin ingin menghapus tugas ini?')) {
      await deleteTask(taskId);
      await loadData();
    }
  };

  // Material Handlers
  const handleOpenMaterialModal = (courseId = null, material = null) => {
    setEditingMaterial(material);
    setMaterialModalDefaultCourseId(courseId || selectedCourseId || (courses[0]?.id || ''));
    setMaterialModalOpen(true);
  };

  const handleSaveMaterial = async (formData) => {
    if (editingMaterial) {
      await updateMaterial(editingMaterial.id, formData);
    } else {
      await createMaterial(formData);
    }
    await loadData();
  };

  const handleDeleteMaterial = async (materialId) => {
    if (window.confirm('Yakin ingin menghapus materi ini?')) {
      await deleteMaterial(materialId);
      await loadData();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Navigation Bar */}
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenTaskModal={() => handleOpenTaskModal()}
        onOpenCourseModal={() => handleOpenCourseModal()}
        onOpenBackupModal={() => setBackupModalOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        tasks={tasks}
        onOpenTask={(t) => handleOpenTaskModal(t.courseId, t)}
        onViewAllTasks={() => { setSelectedCourseId(null); setActiveTab('tasks'); }}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedCourseId(null);
          }}
          courses={courses}
          selectedCourseId={selectedCourseId}
          onSelectCourse={(id) => setSelectedCourseId(id)}
          onOpenCourseModal={() => handleOpenCourseModal()}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          stats={dashboardData?.stats || {}}
        />

        {/* Main Content Area */}
        <main className="flex-1 lg:pl-64 p-4 sm:p-6 lg:p-8 min-w-0">
          {selectedCourseId && currentCourseDetail ? (
            /* Single Course Detail View (Per Matakuliah isinya Tugas & Materi) */
            <CourseDetailView
              course={currentCourseDetail}
              onBack={() => setSelectedCourseId(null)}
              onOpenTaskModal={(cId) => handleOpenTaskModal(cId)}
              onOpenMaterialModal={(cId) => handleOpenMaterialModal(cId)}
              onEditCourse={(c) => handleOpenCourseModal(c)}
              onEditTask={(t) => handleOpenTaskModal(t.courseId, t)}
              onDeleteTask={handleDeleteTask}
              onToggleTaskStatus={handleToggleTaskStatus}
              onToggleMemberChecklist={handleToggleMemberChecklist}
              onEditMaterial={(m) => handleOpenMaterialModal(m.courseId, m)}
              onDeleteMaterial={handleDeleteMaterial}
            />
          ) : (
            /* Tab Views */
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  dashboardData={dashboardData}
                  courses={courses}
                  onSelectCourse={(id) => setSelectedCourseId(id)}
                  onOpenTaskModal={() => handleOpenTaskModal()}
                  onOpenCourseModal={() => handleOpenCourseModal()}
                  onToggleTaskStatus={handleToggleTaskStatus}
                  onEditTask={(t) => handleOpenTaskModal(t.courseId, t)}
                  onViewAllTasks={() => setActiveTab('tasks')}
                  onViewAllCourses={() => setActiveTab('courses')}
                />
              )}

              {activeTab === 'courses' && (
                <CoursesView
                  courses={courses}
                  onSelectCourse={(id) => setSelectedCourseId(id)}
                  onOpenCourseModal={() => handleOpenCourseModal()}
                  onEditCourse={(c) => handleOpenCourseModal(c)}
                  onDeleteCourse={handleDeleteCourse}
                  onOpenTaskModal={(cId) => handleOpenTaskModal(cId)}
                  onOpenMaterialModal={(cId) => handleOpenMaterialModal(cId)}
                  searchQuery={searchQuery}
                />
              )}

              {activeTab === 'tasks' && (
                <TasksView
                  tasks={tasks}
                  courses={courses}
                  onOpenTaskModal={() => handleOpenTaskModal()}
                  onEditTask={(t) => handleOpenTaskModal(t.courseId, t)}
                  onDeleteTask={handleDeleteTask}
                  onToggleTaskStatus={handleToggleTaskStatus}
                  onToggleMemberChecklist={handleToggleMemberChecklist}
                  onSelectCourse={(id) => setSelectedCourseId(id)}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                />
              )}

              {activeTab === 'materials' && (
                <MaterialsView
                  materials={materials}
                  courses={courses}
                  onOpenMaterialModal={() => handleOpenMaterialModal()}
                  onEditMaterial={(m) => handleOpenMaterialModal(m.courseId, m)}
                  onDeleteMaterial={handleDeleteMaterial}
                  onSelectCourse={(id) => setSelectedCourseId(id)}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                />
              )}

              {activeTab === 'calendar' && (
                <CalendarView
                  tasks={tasks}
                  onEditTask={(t) => handleOpenTaskModal(t.courseId, t)}
                  onSelectCourse={(id) => setSelectedCourseId(id)}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      <CourseModal
        isOpen={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        onSave={handleSaveCourse}
        course={editingCourse}
      />

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        task={editingTask}
        courses={courses}
        defaultCourseId={taskModalDefaultCourseId}
      />

      <MaterialModal
        isOpen={materialModalOpen}
        onClose={() => setMaterialModalOpen(false)}
        onSave={handleSaveMaterial}
        material={editingMaterial}
        courses={courses}
        defaultCourseId={materialModalDefaultCourseId}
      />

      <ReminderToast
        toast={toast}
        onClose={() => setToast(null)}
        onView={() => {
          setToast(null);
          setSelectedCourseId(null);
          setActiveTab('tasks');
        }}
      />

      <BackupModal
        isOpen={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        onRefreshData={loadData}
      />
    </div>
  );
}
