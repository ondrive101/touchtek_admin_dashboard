import React, { useState, useEffect, useMemo } from "react";
import { format } from "date-fns";
import { toast } from "react-hot-toast";
import {
  Calendar as CalendarIcon,
  Check,
  Edit,
  MoreHorizontal,
  Plus,
  Search,
  Share2,
  Star,
  Trash2,
  X,
  BarChart3,
  FolderPlus,
  Users,
  Briefcase,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpDown,
  Circle,
  CheckCircle2,
  StarOff,
  Share,
} from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

// Priority colors
const priorityColors = {
  low: "bg-blue-100 text-blue-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
};

// Status badges
const statusBadges = {
  pending: "bg-yellow-100 text-yellow-800",
  inProgress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
};

const PersonalTodo = ({ session }) => {
  // State for todos
  const [todos, setTodos] = useState(() => {
    const savedTodos = localStorage.getItem("todos");
    return savedTodos
      ? JSON.parse(savedTodos)
      : [
          {
            id: 1,
            title: "Complete project proposal",
            description:
              "Finish the quarterly project proposal for client review",
            priority: "high",
            status: "pending",
            dueDate: "2025-06-10",
            createdAt: "2025-06-01",
            isStarred: true,
            tags: ["work", "important"],
            sharedWith: [],
            projectId: null,
          },
          {
            id: 2,
            title: "Schedule team meeting",
            description: "Set up weekly team sync for project updates",
            priority: "medium",
            status: "pending",
            dueDate: "2025-06-05",
            createdAt: "2025-06-01",
            isStarred: false,
            tags: ["work", "team"],
            sharedWith: [],
            projectId: null,
          },
          {
            id: 3,
            title: "Grocery shopping",
            description: "Buy fruits, vegetables, and other essentials",
            priority: "low",
            status: "completed",
            dueDate: "2025-06-02",
            createdAt: "2025-06-01",
            isStarred: false,
            tags: ["personal"],
            sharedWith: [],
            projectId: null,
          },
        ];
  });

  // State for projects
  const [projects, setProjects] = useState(() => {
    const savedProjects = localStorage.getItem("projects");
    return savedProjects ? JSON.parse(savedProjects) : [];
  });

  // Active project state
  const [activeProject, setActiveProject] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showProjectShareModal, setShowProjectShareModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [newMember, setNewMember] = useState("");

  // Project form data
  const [projectFormData, setProjectFormData] = useState({
    id: null,
    title: "",
    description: "",
    color: "#4f46e5",
    members: [],
  });

  // UI states
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    id: null,
    title: "",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: "",
    createdAt: "",
    isStarred: false,
    tags: [],
    sharedWith: [],
    projectId: null,
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);

  // Filters and search
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("dueDate");
  const [sortOrder, setSortOrder] = useState("asc");

  // Share functionality
  const [shareEmail, setShareEmail] = useState("");
  const [shareId, setShareId] = useState(null);

  // Stats calculation - defined once using useMemo
  const stats = useMemo(() => {
    // Filter todos based on active project
    const projectTodos = todos.filter((todo) => {
      // If we have projects but none selected, don't show any todos
      if (projects.length > 0 && activeProject === null) {
        return false;
      }
      // If a project is selected, show todos for that project
      else if (activeProject !== null) {
        return todo.projectId === activeProject;
      }
      // If no projects exist yet, don't show any todos
      else {
        return false;
      }
    });

    const total = projectTodos.length;
    const completed = projectTodos.filter(
      (todo) => todo.status === "completed"
    ).length;
    const pending = projectTodos.filter(
      (todo) => todo.status === "pending" || todo.status === "inProgress"
    ).length;
    const highPriority = projectTodos.filter(
      (todo) => todo.priority === "high"
    ).length;
    const completionRate =
      total > 0 ? Math.round((completed / total) * 100) : 0;

    // Project-specific stats
    const projectStats = {};
    if (activeProject) {
      const currentProject = projects.find((p) => p.id === activeProject);
      if (currentProject) {
        projectStats.title = currentProject.title;
        projectStats.color = currentProject.color;
        projectStats.memberCount = currentProject.members.length;
      }
    }

    return {
      total,
      completed,
      pending,
      highPriority,
      completionRate,
      projectStats,
    };
  }, [todos, activeProject, projects]);

  // Save todos and projects to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem("projects", JSON.stringify(projects));
  }, [projects]);

  // Pagination and filtering logic is handled with useMemo

  const handleInputChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleTagInput = (e) => {
    if (e.key === "Enter" && e.target.value.trim() !== "") {
      const newTag = e.target.value.trim();
      if (!formData.tags.includes(newTag)) {
        setFormData({
          ...formData,
          tags: [...formData.tags, newTag],
        });
      }
      e.target.value = "";
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  const handleClose = () => {
    setShowModal(false);
    setShowEditModal(false);
    setEditMode(false);
    setFormData({
      id: null,
      title: "",
      description: "",
      priority: "medium",
      status: "pending",
      dueDate: "",
      createdAt: "",
      isStarred: false,
      tags: [],
      sharedWith: [],
      projectId: activeProject,
    });
    setLoading(false);
  };

  //************************************* */
  const handleAddProject = () => {
    setProjectFormData({
      id: null,
      title: "",
      description: "",
      color: "#4f46e5",
      members: [],
    });
    setShowProjectModal(true);
  };
  const handleSubmitProject = () => {
    try {
      setLoading(true);

      // Validate form
      if (!projectFormData.title) {
        toast.error("Project title is required");
        setLoading(false);
        return;
      }

      const newProject = {
        ...projectFormData,
        id: projectFormData.id || Date.now(),
        createdAt:
          projectFormData.createdAt || new Date().toISOString().split("T")[0],
        createdBy:
          projectFormData.createdBy ||
          session?.user?.email ||
          "user@example.com",
      };

      console.log(newProject);

      if (projectFormData.id) {
        // Update existing project
        setProjects(
          projects.map((project) =>
            project.id === projectFormData.id ? newProject : project
          )
        );
        toast.success("Project updated successfully");
      } else {
        // Add new project
        setProjects([...projects, newProject]);
        setActiveProject(newProject.id); // Automatically switch to new project
        toast.success("Project created successfully");
      }

      setShowProjectModal(false);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
      toast.error("An error occurred");
    }
  };

  //************************************* */

  const handleEditProject = (project) => {
    setProjectFormData({ ...project });
    setShowProjectModal(true);
  };

  const handleDeleteProject = (projectId) => {
    // Delete project
    setProjects(projects.filter((project) => project.id !== projectId));

    // Delete all todos associated with this project
    setTodos(todos.filter((todo) => todo.projectId !== projectId));

    // Reset active project if it was the deleted one
    if (activeProject === projectId) {
      setActiveProject(null);
    }

    toast.success("Project deleted successfully");
  };

  const handleShareProject = (project) => {
    setSelectedProject(project);
    setShowProjectShareModal(true);
  };

  const handleAddMember = () => {
    if (!newMember || !selectedProject) return;

    if (selectedProject.members.includes(newMember)) {
      toast.error("This member is already added to the project");
      return;
    }

    const updatedProject = {
      ...selectedProject,
      members: [...selectedProject.members, newMember],
    };

    setProjects(
      projects.map((p) => (p.id === selectedProject.id ? updatedProject : p))
    );

    setSelectedProject(updatedProject);
    setNewMember("");
    toast.success(`${newMember} added to project`);
  };

  const handleRemoveMember = (memberEmail) => {
    if (!selectedProject) return;

    const updatedProject = {
      ...selectedProject,
      members: selectedProject.members.filter((m) => m !== memberEmail),
    };

    setProjects(
      projects.map((p) => (p.id === selectedProject.id ? updatedProject : p))
    );

    setSelectedProject(updatedProject);
    toast.success(`${memberEmail} removed from project`);
  };

  const handleAddTodo = () => {
    setEditMode(false);
    setFormData({
      id: null,
      title: "",
      description: "",
      priority: "medium",
      status: "pending",
      dueDate: "",
      createdAt: new Date().toISOString().split("T")[0],
      isStarred: false,
      tags: [],
      sharedWith: [],
      projectId: activeProject,
    });
    setShowEditModal(true);
  };

  const handleEditTodo = (todo) => {
    setEditMode(true);
    setFormData({ ...todo });
    setShowEditModal(true);
  };

  const handleDeleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
    toast.success("Todo deleted successfully");
  };

  const handleToggleStatus = (id) => {
    setTodos(
      todos.map((todo) => {
        if (todo.id === id) {
          const newStatus =
            todo.status === "completed" ? "pending" : "completed";
          return { ...todo, status: newStatus };
        }
        return todo;
      })
    );
    toast.success("Todo status updated");
  };

  const handleToggleStar = (id) => {
    setTodos(
      todos.map((todo) => {
        if (todo.id === id) {
          return { ...todo, isStarred: !todo.isStarred };
        }
        return todo;
      })
    );
  };

  const handleShareTodo = (id) => {
    setFormData(todos.find((todo) => todo.id === id));
    setShowShareModal(true);
  };

  const handleSubmitShare = () => {
    if (!shareEmail) {
      toast.error("Please enter an email address");
      return;
    }

    setTodos(
      todos.map((todo) => {
        if (todo.id === formData.id) {
          return {
            ...todo,
            sharedWith: [...todo.sharedWith, shareEmail],
          };
        }
        return todo;
      })
    );

    toast.success(`Todo shared with ${shareEmail}`);
    setShareEmail("");
    setShowShareModal(false);
  };

  const handleSubmit = () => {
    try {
      setLoading(true);

      // Validate form
      if (!formData.title) {
        toast.error("Title is required");
        setLoading(false);
        return;
      }

      if (editMode) {
        // Update existing todo
        setTodos(
          todos.map((todo) => (todo.id === formData.id ? formData : todo))
        );
        toast.success("Todo updated successfully");
      } else {
        // Add new todo
        const newTodo = {
          ...formData,
          id: Date.now(),
          createdAt: new Date().toISOString().split("T")[0],
          projectId: activeProject,
        };
        setTodos([...todos, newTodo]);
        toast.success("Todo added successfully");
      }

      handleClose();
    } catch (error) {
      console.error(error);
      setLoading(false);
      toast.error("An error occurred");
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const getDueDateColor = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);

    // Calculate days difference
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return "text-red-600"; // Overdue
    if (diffDays <= 2) return "text-orange-600"; // Due soon
    return "text-green-600"; // Due later
  };

  // Filter and sort todos - defined once using useMemo
  const filteredTodos = useMemo(() => {
    return todos
      .filter((todo) => {
        // Filter by project
        if (activeProject !== null && todo.projectId !== activeProject)
          return false;
        if (activeProject === null && todo.projectId !== null) return false;

        // Filter by tab
        if (activeTab === "pending" && todo.status !== "pending") return false;
        if (activeTab === "completed" && todo.status !== "completed")
          return false;
        if (activeTab === "starred" && !todo.isStarred) return false;

        // Filter by priority
        if (priorityFilter !== "all" && todo.priority !== priorityFilter)
          return false;

        // Filter by search query
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          return (
            todo.title.toLowerCase().includes(query) ||
            todo.description.toLowerCase().includes(query) ||
            todo.tags.some((tag) => tag.toLowerCase().includes(query))
          );
        }

        return true;
      })
      .sort((a, b) => {
        // Sort by selected field
        if (sortBy === "dueDate") {
          if (!a.dueDate) return sortOrder === "asc" ? 1 : -1;
          if (!b.dueDate) return sortOrder === "asc" ? -1 : 1;
          return sortOrder === "asc"
            ? new Date(a.dueDate) - new Date(b.dueDate)
            : new Date(b.dueDate) - new Date(a.dueDate);
        }

        if (sortBy === "priority") {
          const priorityValues = { low: 1, medium: 2, high: 3 };
          return sortOrder === "asc"
            ? priorityValues[a.priority] - priorityValues[b.priority]
            : priorityValues[b.priority] - priorityValues[a.priority];
        }

        // Sort by title
        return sortOrder === "asc"
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title);
      });
  }, [todos, activeTab, priorityFilter, searchQuery, sortBy, sortOrder]);

  // Calculate pagination values using useMemo to avoid duplicate declarations
  const { totalPages, currentTodos } = useMemo(() => {
    const totalPages = Math.ceil(filteredTodos.length / itemsPerPage);
    const currentTodos = filteredTodos.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
    return { totalPages, currentTodos };
  }, [filteredTodos, currentPage, itemsPerPage]);

  return (
    <>
      {/* Main Todo Interface */}
      <Dialog>
        <DialogTrigger asChild>
          <Button
            // size="md"
            // color="secondary"
            variant="outline"
            className="rounded-lg"
            onClick={() => setShowModal(true)}
          >
            <Plus className="w-5 h-5 ltr:mr-2 rtl:ml-2" />
            Personal Task
          </Button>
        </DialogTrigger>
        <DialogContent size="5xl">
          <DialogHeader>
            <div className="flex items-center gap-3 p-2">
              <div className="h-12 w-12 rounded-sm border border-border grid place-content-center">
                <Icon
                  icon="heroicons:square-3-stack-3d"
                  className="w-5 h-5 text-default-500"
                />
              </div>
              <div>
                <div className="text-base font-semibold text-default-700  mb-1">
                  To do List
                </div>
                <p className="text-xs text-default-500 ">Task Details</p>
              </div>
            </div>
          </DialogHeader>
          <div className="space-y-4">
            {/* Project Selector */}
            <div className="mb-4 p-3 bg-muted/30 rounded-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-muted-foreground" />
                  <h3 className="font-medium">Project</h3>
                </div>

                <div className="flex flex-1 sm:max-w-[300px] items-center gap-2">
                  {projects.length === 0 ? (
                    <div className="flex-1 flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        No projects yet
                      </span>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={handleAddProject}
                        className="shrink-0"
                      >
                        <FolderPlus className="h-4 w-4 mr-2" />
                        Create First Project
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Select
                        value={activeProject}
                        onValueChange={setActiveProject}
                      >
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Select a project" />
                        </SelectTrigger>
                        <SelectContent className="z-[1000]">
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: project.color }}
                                />
                                <span>{project.title}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleAddProject}
                        className="shrink-0"
                      >
                        <FolderPlus className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {activeProject && (
                <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    {projects.find((p) => p.id === activeProject) && (
                      <div className="flex flex-col">
                        <h3 className="font-medium">
                          {projects.find((p) => p.id === activeProject)?.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {
                            projects.find((p) => p.id === activeProject)
                              ?.description
                          }
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handleShareProject(
                          projects.find((p) => p.id === activeProject)
                        )
                      }
                      className="flex items-center gap-1"
                    >
                      <Users className="h-4 w-4" />
                      <span>Share</span>
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handleEditProject(
                          projects.find((p) => p.id === activeProject)
                        )
                      }
                      className="flex items-center gap-1"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteProject(activeProject)}
                      className="flex items-center gap-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Header with Stats and Add Button */}

            {projects.length > 0 && (
              <>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <h2 className="text-2xl font-bold">
                      {projects.length === 0
                        ? "Create Your First Project"
                        : activeProject
                        ? "Project Tasks"
                        : "Select a Project"}
                    </h2>
                    {projects.length > 0 && (
                      <Badge variant="outline" className="ml-2">
                        {stats.total} tasks
                      </Badge>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    {projects.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowStatsModal(true)}
                        className="flex items-center gap-1"
                      >
                        <BarChart3 className="h-4 w-4" />
                        <span>Stats</span>
                      </Button>
                    )}

                    <Button
                      onClick={handleAddTodo}
                      className="bg-primary hover:bg-primary/90"
                      disabled={
                        projects.length === 0 ||
                        (projects.length > 0 && activeProject === null)
                      }
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Task
                    </Button>
                  </div>
                </div>

                {/* Search and Filter Bar */}
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between bg-muted/40 p-3 rounded-lg">
                  <div className="relative flex-1">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search tasks..."
                      className="pl-8"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                    <Select
                      value={priorityFilter}
                      onValueChange={setPriorityFilter}
                    >
                      <SelectTrigger className="w-[130px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <span>Priority</span>
                      </SelectTrigger>
                      <SelectContent className="z-[1000]">
                        <SelectItem value="all">All Priorities</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-[130px]">
                        <ArrowUpDown className="h-4 w-4 mr-2" />
                        <span>Sort By</span>
                      </SelectTrigger>
                      <SelectContent className="z-[1000]">
                        <SelectItem value="dueDate">Due Date</SelectItem>
                        <SelectItem value="priority">Priority</SelectItem>
                        <SelectItem value="title">Title</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                      }
                      className="w-10 h-10"
                    >
                      {sortOrder === "asc" ? "↑" : "↓"}
                    </Button>
                  </div>
                </div>

                {/* Tabs */}
                <Tabs
                  defaultValue="all"
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="w-full"
                >
                  <TabsList className="grid grid-cols-4 mb-4">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                    <TabsTrigger value="starred">Starred</TabsTrigger>
                  </TabsList>

                  <TabsContent value={activeTab} className="mt-0">
                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between mb-1 text-sm">
                        <span>Progress</span>
                        <span>{stats.completionRate}%</span>
                      </div>
                      <Progress value={stats.completionRate} className="h-2" />
                    </div>

                    {/* Todo Cards Grid */}
                    {currentTodos.length === 0 ? (
                      <div className="text-center py-10 border border-dashed rounded-lg">
                        <Icon
                          icon="heroicons:document-text"
                          className="w-12 h-12 mx-auto text-muted-foreground"
                        />
                        <h3 className="mt-4 text-lg font-medium">
                          No tasks found
                        </h3>
                        <p className="text-muted-foreground mt-1">
                          Add a new task or change your filters
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {currentTodos.map((todo) => (
                          <Card key={todo.id} className="overflow-hidden">
                            <CardHeader className="p-4 pb-2 flex flex-row justify-between items-start">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Checkbox
                                    checked={todo.status === "completed"}
                                    onCheckedChange={() =>
                                      handleToggleStatus(todo.id)
                                    }
                                    className="h-5 w-5"
                                  />
                                  <h3
                                    className={`font-medium ${
                                      todo.status === "completed"
                                        ? "line-through text-muted-foreground"
                                        : ""
                                    }`}
                                  >
                                    {todo.title}
                                  </h3>
                                </div>

                                {/* Project Badge */}
                                {todo.projectId && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs mb-2"
                                    style={{
                                      backgroundColor: getProjectColor(
                                        todo.projectId
                                      ),
                                      borderColor: getProjectColor(
                                        todo.projectId
                                      ),
                                      color: getContrastColor(
                                        getProjectColor(todo.projectId)
                                      ),
                                    }}
                                  >
                                    {getProjectTitle(todo.projectId)}
                                  </Badge>
                                )}
                              </div>

                              <div className="flex items-center gap-1">
                                <Badge
                                  variant={getPriorityVariant(todo.priority)}
                                  className="capitalize"
                                >
                                  {todo.priority}
                                </Badge>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className={`h-6 w-6 ${
                                    todo.starred
                                      ? "text-yellow-500"
                                      : "text-muted-foreground"
                                  }`}
                                  onClick={() => handleToggleStar(todo.id)}
                                >
                                  {todo.starred ? (
                                    <Star className="h-4 w-4 fill-current" />
                                  ) : (
                                    <Star className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </CardHeader>

                            <CardContent className="p-4 pt-0">
                              {todo.description && (
                                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                  {todo.description}
                                </p>
                              )}

                              <div className="flex flex-wrap gap-1 mt-2">
                                {todo.tags.slice(0, 2).map((tag) => (
                                  <Badge
                                    key={tag}
                                    variant="outline"
                                    className="text-xs"
                                  >
                                    {tag}
                                  </Badge>
                                ))}
                                {todo.tags.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{todo.tags.length - 2}
                                  </Badge>
                                )}
                              </div>

                              {todo.dueDate && (
                                <div
                                  className={`flex items-center mt-3 text-sm ${getDueDateColor(
                                    todo.dueDate
                                  )}`}
                                >
                                  <Calendar className="h-4 w-4 mr-1" />
                                  <span>
                                    Due:{" "}
                                    {new Date(
                                      todo.dueDate
                                    ).toLocaleDateString()}
                                  </span>
                                </div>
                              )}

                              {todo.sharedWith.length > 0 && (
                                <div className="flex items-center mt-2">
                                  <span className="text-xs text-muted-foreground mr-2">
                                    Shared with:
                                  </span>
                                  <div className="flex -space-x-2">
                                    {todo.sharedWith
                                      .slice(0, 3)
                                      .map((email, i) => (
                                        <Avatar
                                          key={i}
                                          className="h-6 w-6 border-2 border-background"
                                        >
                                          <AvatarFallback className="text-[10px]">
                                            {email
                                              .substring(0, 2)
                                              .toUpperCase()}
                                          </AvatarFallback>
                                        </Avatar>
                                      ))}
                                    {todo.sharedWith.length > 3 && (
                                      <Avatar className="h-6 w-6 border-2 border-background">
                                        <AvatarFallback className="text-[10px]">
                                          +{todo.sharedWith.length - 3}
                                        </AvatarFallback>
                                      </Avatar>
                                    )}
                                  </div>
                                </div>
                              )}
                            </CardContent>

                            <CardFooter className="p-2 flex justify-end gap-1 border-t bg-muted/20">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-blue-600"
                                onClick={() => handleShareTodo(todo.id)}
                              >
                                <Share2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-amber-600"
                                onClick={() => handleEditTodo(todo)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-600"
                                onClick={() => handleDeleteTodo(todo.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </CardFooter>
                          </Card>
                        ))}
                      </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex justify-center mt-6">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                              handlePageChange(Math.max(1, currentPage - 1))
                            }
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>

                          <div className="flex items-center">
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                              .filter((page) => {
                                // Show first page, last page, current page, and pages around current
                                return (
                                  page === 1 ||
                                  page === totalPages ||
                                  Math.abs(page - currentPage) <= 1
                                );
                              })
                              .map((page, index, array) => (
                                <React.Fragment key={page}>
                                  {index > 0 &&
                                    array[index - 1] !== page - 1 && (
                                      <span className="mx-1">...</span>
                                    )}
                                  <Button
                                    variant={
                                      currentPage === page
                                        ? "default"
                                        : "outline"
                                    }
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handlePageChange(page)}
                                  >
                                    {page}
                                  </Button>
                                </React.Fragment>
                              ))}
                          </div>

                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                              handlePageChange(
                                Math.min(totalPages, currentPage + 1)
                              )
                            }
                            disabled={currentPage === totalPages}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Todo Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editMode ? "Edit Task" : "Add New Task"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="title" className="text-sm font-medium">
                Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Task title"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-sm font-medium">
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                placeholder="Task description"
                className="mt-1 min-h-[100px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="priority" className="text-sm font-medium">
                  Priority
                </Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) =>
                    handleInputChange("priority", value)
                  }
                >
                  <SelectTrigger id="priority" className="mt-1">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent className="z-[1000]">
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="status" className="text-sm font-medium">
                  Status
                </Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => handleInputChange("status", value)}
                >
                  <SelectTrigger id="status" className="mt-1">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="z-[1000]">
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="inProgress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="projectSelect" className="text-sm font-medium">
                Project
              </Label>
              <Select
                value={formData.projectId}
                onValueChange={(value) => handleInputChange("projectId", value)}
              >
                <SelectTrigger id="projectSelect" className="mt-1">
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent className="z-[1000]">
                  <SelectItem value={null}>Personal Task</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        <span>{project.title}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="dueDate" className="text-sm font-medium">
                Due Date
              </Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) => handleInputChange("dueDate", e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-sm font-medium flex items-center justify-between">
                <span>Tags</span>
                <span className="text-xs text-muted-foreground">
                  Press Enter to add
                </span>
              </Label>
              <Input
                placeholder="Add tags..."
                className="mt-1"
                onKeyDown={handleTagInput}
              />

              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="px-2 py-1">
                      {tag}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-4 w-4 ml-1 hover:bg-transparent"
                        onClick={() => removeTag(tag)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isStarred"
                checked={formData.isStarred}
                onChange={(e) =>
                  handleInputChange("isStarred", e.target.checked)
                }
                className="rounded border-gray-300"
              />
              <Label
                htmlFor="isStarred"
                className="text-sm font-medium cursor-pointer"
              >
                Mark as important
              </Label>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>

            {loading ? (
              <Button disabled>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait...
              </Button>
            ) : (
              <Button onClick={handleSubmit}>
                {editMode ? "Update Task" : "Add Task"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Todo Modal */}
      <Dialog open={showShareModal} onOpenChange={setShowShareModal}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Share Task</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="shareEmail" className="text-sm font-medium">
                Email Address
              </Label>
              <Input
                id="shareEmail"
                type="email"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                placeholder="Enter email address"
                className="mt-1"
              />
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <h3 className="font-medium mb-2">{formData.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {formData.description}
              </p>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowShareModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitShare}>Share</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Project Modal */}
      <Dialog open={showProjectModal} onOpenChange={setShowProjectModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {projectFormData.id ? "Edit Project" : "Create New Project"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="projectTitle" className="text-sm font-medium">
                Project Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="projectTitle"
                value={projectFormData.title}
                onChange={(e) =>
                  setProjectFormData({
                    ...projectFormData,
                    title: e.target.value,
                  })
                }
                placeholder="Enter project title"
                className="mt-1"
              />
            </div>

            <div>
              <Label
                htmlFor="projectDescription"
                className="text-sm font-medium"
              >
                Description
              </Label>
              <Textarea
                id="projectDescription"
                value={projectFormData.description}
                onChange={(e) =>
                  setProjectFormData({
                    ...projectFormData,
                    description: e.target.value,
                  })
                }
                placeholder="Project description"
                className="mt-1 min-h-[100px]"
              />
            </div>

            <div>
              <Label htmlFor="projectColor" className="text-sm font-medium">
                Project Color
              </Label>
              <div className="flex items-center gap-3 mt-1">
                <Input
                  id="projectColor"
                  type="color"
                  value={projectFormData.color}
                  onChange={(e) =>
                    setProjectFormData({
                      ...projectFormData,
                      color: e.target.value,
                    })
                  }
                  className="w-12 h-10 p-1"
                />
                <div
                  className="w-full h-8 rounded-md"
                  style={{ backgroundColor: projectFormData.color }}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setShowProjectModal(false)}
            >
              Cancel
            </Button>

            {loading ? (
              <Button disabled>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait...
              </Button>
            ) : (
              <Button onClick={handleSubmitProject}>
                {projectFormData.id ? "Update Project" : "Create Project"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Project Share Modal */}
      <Dialog
        open={showProjectShareModal}
        onOpenChange={setShowProjectShareModal}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Share Project</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {selectedProject && (
              <div className="p-4 bg-muted rounded-lg">
                <h3 className="font-medium mb-1">{selectedProject.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {selectedProject.description}
                </p>
              </div>
            )}

            <div>
              <Label htmlFor="newMember" className="text-sm font-medium">
                Add Team Member
              </Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="newMember"
                  type="email"
                  value={newMember}
                  onChange={(e) => setNewMember(e.target.value)}
                  placeholder="Enter email address"
                  className="flex-1"
                />
                <Button onClick={handleAddMember}>Add</Button>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">
                Team Members
              </Label>

              {selectedProject && selectedProject.members.length > 0 ? (
                <ScrollArea className="h-[200px]">
                  <div className="space-y-2 p-1">
                    {selectedProject.members.map((member) => (
                      <div
                        key={member}
                        className="flex items-center justify-between p-2 bg-muted/50 rounded-md"
                      >
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {member.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{member}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600"
                          onClick={() => handleRemoveMember(member)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-6 border border-dashed rounded-lg">
                  <Users className="w-10 h-10 mx-auto text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    No team members yet
                  </p>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button onClick={() => setShowProjectShareModal(false)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stats Modal */}
      <Dialog open={showStatsModal} onOpenChange={setShowStatsModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {activeProject ? (
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{
                      backgroundColor: stats.projectStats?.color || "#4f46e5",
                    }}
                  />
                  <span>
                    {stats.projectStats?.title || "Project"} Statistics
                  </span>
                </div>
              ) : (
                "Personal Task Statistics"
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {activeProject && stats.projectStats && (
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-medium">
                        {stats.projectStats.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {
                          projects.find((p) => p.id === activeProject)
                            ?.description
                        }
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="flex items-center gap-1"
                      >
                        <Users className="h-3 w-3" />
                        <span>{stats.projectStats.memberCount} members</span>
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Tasks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.total}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Completion Rate
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.completionRate}%
                  </div>
                  <Progress value={stats.completionRate} className="h-2 mt-2" />
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Completed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold text-green-600">
                    {stats.completed}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Pending
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold text-yellow-600">
                    {stats.pending}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    High Priority
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold text-red-600">
                    {stats.highPriority}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <h3 className="font-medium mb-3">Task Distribution</h3>
              <div className="h-8 w-full rounded-full overflow-hidden flex">
                <div
                  className="bg-green-500 h-full transition-all duration-500"
                  style={{ width: `${stats.completionRate}%` }}
                />
                <div
                  className="bg-yellow-500 h-full transition-all duration-500"
                  style={{ width: `${100 - stats.completionRate}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
                  <span>Completed</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-yellow-500 mr-1"></div>
                  <span>Pending</span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button onClick={() => setShowStatsModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PersonalTodo;
