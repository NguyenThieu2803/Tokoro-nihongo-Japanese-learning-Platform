import type React from "react";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/Card";
import {
  Eye,
  PenLine,
  Plus,
  Pencil,
  Trash,
  X,
  Book,
  Star,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { CreateNotebookModal } from "../../../components/ModalNotebook/CreateNotebookModal";
import { EditNotebookModal } from "../../../components/ModalNotebook/EditNotebookModal";
import {
  createNotebook,
  deleteNotebook,
  getNotebook,
  updateNotebook,
} from "../../../apis/notebook";
import { ToastContainer } from "react-toastify";
import { showErrorToast, showSuccessToast } from "../../../utils/toast";
import { DeleteNotebookModal } from "../../../components/ModalNotebook/DeleteNotebookModal";
import { useNavigate } from "react-router-dom";
import { apiService } from "../../../apis/api-config";
import * as randomWords from "random-words";
const Avatar = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div
      className={`relative inline-block rounded-full overflow-hidden bg-gray-200 ${className}`}
    >
      {children}
    </div>
  );
};

const AvatarFallback = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gray-200 ${className}`}
    >
      {children}
    </div>
  );
};

export interface Notebook {
  notebookId: string;
  name: string;
  wordCount: number;
  createdDate: string;
}

// Generate random Japanese study-related titles based on a word
const generateTitleFromWord = (word: string) => {
  const prefixes = ["JLPT", "Basic", "Advanced", "Essential", "Common"];
  const suffixes = ["Vocabulary", "Words", "Phrases", "Expressions", "Terms"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];

  // Capitalize first letter of the word
  const capitalizedWord = word.charAt(0).toUpperCase() + word.slice(1);

  return `${prefix} ${capitalizedWord} ${suffix}`;
};

// Generate random Japanese-sounding author names
const generateAuthorName = () => {
  const firstNames = [
    "Haki",
    "Yuki",
    "Akira",
    "Haruka",
    "Kenji",
    "Mizuki",
    "Sora",
    "Rin",
    "Takashi",
    "Hikari",
  ];
  const lastNames = [
    "Tanaka",
    "Suzuki",
    "Yamamoto",
    "Nakamura",
    "Watanabe",
    "Takahashi",
    "Kobayashi",
    "Sato",
    "Ito",
    "Kato",
  ];

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];

  return `${firstName} ${lastName}`;
};

export default function NotebookPage() {
  const [editMode, setEditMode] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [personalNotebooks, setPersonalNotebooks] = useState<Notebook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExploreLoading, setIsExploreLoading] = useState(true);
  const [selectedNotebook, setSelectedNotebook] = useState<Notebook | null>(
    null
  );
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // New state for handling "See All" functionality
  const [showAllExplore, setShowAllExplore] = useState(false);
  const [showAllPersonal, setShowAllPersonal] = useState(false);

  // Generate 15 random words once
  const randomKeywords = useMemo(
    () => randomWords.generate({ exactly: 15 }),
    []
  );

  const navigate = useNavigate();
  interface ExploreNotebook {
    id: number;
    title: string;
    wordCount: number;
    author: string;
    views: number;
    keyword: string;
  }

  const [exploreNotebooks, setExploreNotebooks] = useState<ExploreNotebook[]>(
    []
  );

  // Add new state to track last fetch time
  const CACHE_KEY = "exploreNotebooksCache";
  const LAST_FETCH_KEY = "exploreNotebooksLastFetch";
  const ONE_HOUR = 60 * 60 * 1000; // 1 hour in milliseconds

  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const isLoggedIn = !!userInfo.userId;
    setIsLoggedIn(isLoggedIn);
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchNotebooks();
    }
  }, [isLoggedIn]);

  const fetchNotebooks = async () => {
    setIsLoading(true);
    try {
      const notebooks = await getNotebook();
      setPersonalNotebooks(notebooks);
    } catch (error) {
      console.error("Error fetching Notebook:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleEditMode = () => {
    setEditMode(!editMode);
  };

  const handleCreateNotebook = async (name: string) => {
    try {
      const newNotebook = await createNotebook(name);
      if (newNotebook) {
        setPersonalNotebooks([...personalNotebooks, newNotebook]);
        showSuccessToast("Successfully created new notebook");
      }
    } catch {
      showErrorToast("Failed to create new notebook");
    }
  };

  const openEditModal = (notebook: Notebook) => {
    setSelectedNotebook(notebook);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (notebook: Notebook) => {
    setSelectedNotebook(notebook);
    setIsDeleteModalOpen(true);
  };

  const handleEditNotebook = async (notebookId: string, newName: string) => {
    try {
      const success = await updateNotebook(notebookId, newName);
      if (success) {
        setPersonalNotebooks(
          personalNotebooks.map((notebook) =>
            notebook.notebookId === notebookId
              ? { ...notebook, name: newName }
              : notebook
          )
        );
        showSuccessToast("Successfully updated notebook");
      }
    } catch {
      showErrorToast("Failed to update notebook");
    }
  };

  const handleDeleteNotebook = async (notebookId: string) => {
    try {
      const success = await deleteNotebook(notebookId);
      if (success) {
        setPersonalNotebooks(
          personalNotebooks.filter(
            (notebook) => notebook.notebookId !== notebookId
          )
        );
        showSuccessToast("Successfully deleted notebook");
      }
    } catch {
      showErrorToast("Failed to delete notebook");
    }
  };

  useEffect(() => {
    const fetchExploreData = async () => {
      setIsExploreLoading(true);

      // Check if cached data exists and when it was last fetched
      const cachedData = localStorage.getItem(CACHE_KEY);
      const lastFetchTime = Number(localStorage.getItem(LAST_FETCH_KEY)) || 0;
      const now = Date.now();
      const shouldRefetch = now - lastFetchTime > ONE_HOUR;

      // Use cached data if available and less than an hour old
      if (cachedData && !shouldRefetch) {
        console.log("Using cached explore data");
        setExploreNotebooks(JSON.parse(cachedData));
        setIsExploreLoading(false);
        return;
      }

      // Otherwise fetch new data
      console.log("Fetching fresh explore data");
      const explore = [];

      for (let i = 0; i < randomKeywords.length; i++) {
        try {
          const keyword = randomKeywords[i];
          const response = await apiService.get("/dictionary/raw", {
            params: { keyword },
          });

          if (response.data) {
            explore.push({
              id: i + 1,
              title: generateTitleFromWord(keyword),
              wordCount:
                response.data.data.length ||
                Math.floor(Math.random() * 50) + 10,
              author: generateAuthorName(),
              views: Math.floor(Math.random() * 15000) + 1000,
              keyword,
            });
          }
        } catch (error) {
          console.error(
            `Error fetching data for keyword ${randomKeywords[i]}:`,
            error
          );
          // Still add entry with fallback data if API call fails
          explore.push({
            id: i + 1,
            title: generateTitleFromWord(randomKeywords[i]),
            wordCount: Math.floor(Math.random() * 50) + 10,
            author: generateAuthorName(),
            views: Math.floor(Math.random() * 15000) + 1000,
            keyword: randomKeywords[i],
          });
        }
      }

      // Update state, save to cache, and update last fetch time
      setExploreNotebooks(explore);
      localStorage.setItem(CACHE_KEY, JSON.stringify(explore));
      localStorage.setItem(LAST_FETCH_KEY, now.toString());
      setIsExploreLoading(false);
    };

    fetchExploreData();
  }, [randomKeywords]); // Keep the dependency on randomKeywords

  const handleNotebookClick = (notebookId: string) => {
    if (!editMode) {
      navigate(`/flashcards/${notebookId}`);
    }
  };

  // Calculate how many notebooks to display
  const displayedExploreNotebooks = showAllExplore
    ? exploreNotebooks
    : exploreNotebooks.slice(0, 5);

  const displayedPersonalNotebooks = showAllPersonal
    ? personalNotebooks
    : personalNotebooks.slice(0, 3); // Show 3 initially plus the "Create New" button

  // Toggle functions for "See All" buttons
  const toggleShowAllExplore = () => {
    setShowAllExplore(!showAllExplore);
  };

  const toggleShowAllPersonal = () => {
    setShowAllPersonal(!showAllPersonal);
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="container mx-auto p-4 max-w-6xl">
        {isLoggedIn ? (
          <>
            {/* Header */}
            <div className="flex justify-between items-center mt-[-20px] mb-6">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-800">
                  My Notebooks
                </h1>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`p-1 ${
                    editMode ? "bg-blue-100 text-blue-600" : ""
                  } transition-colors duration-200`}
                  onClick={toggleEditMode}
                  title={editMode ? "Exit edit mode" : "Edit notebooks"}
                >
                  {editMode ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <PenLine className="h-5 w-5 text-blue-500" />
                  )}
                </Button>
              </div>

              {personalNotebooks.length > 3 && (
                <Button
                  variant="link"
                  className="text-blue-600 hover:text-blue-800 transition-colors flex items-center"
                  onClick={toggleShowAllPersonal}
                >
                  {showAllPersonal ? (
                    <>
                      Show Less <ChevronDown className="ml-1 h-4 w-4" />
                    </>
                  ) : (
                    <>
                      See All Notebooks{" "}
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Personal Notebooks Section with Frame */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-blue-50">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Button
                  className="h-40 bg-gradient-to-br from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white flex flex-col items-center justify-center gap-3 rounded-xl shadow-md hover:shadow-xl transition-all duration-300"
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  <Plus className="h-8 w-8" />
                  <span className="font-medium text-lg">
                    Create New Notebook
                  </span>
                </Button>

                {isLoading ? (
                  <div className="col-span-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="h-40 bg-slate-50 rounded-xl animate-pulse flex flex-col p-5"
                        >
                          <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-slate-200 rounded w-1/4 mb-auto"></div>
                          <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : personalNotebooks.length === 0 ? (
                  <div className="col-span-3 flex flex-col items-center justify-center h-40 bg-slate-50 rounded-xl border-2 border-dashed border-blue-200">
                    <Book className="h-10 w-10 text-blue-300 mb-2" />
                    <p className="text-gray-500 text-center">
                      You don't have any notebooks yet.
                      <br />
                      <span className="text-blue-500">
                        Create a new one to start learning!
                      </span>
                    </p>
                  </div>
                ) : (
                  displayedPersonalNotebooks.map((notebook) => (
                    <Card
                      key={notebook.notebookId}
                      className={`h-40 p-5 cursor-pointer transition-all relative shadow-md ${
                        editMode
                          ? "border-2 border-blue-200"
                          : "hover:shadow-xl transform hover:-translate-y-1"
                      } duration-300 overflow-hidden group`}
                      onClick={() => handleNotebookClick(notebook.notebookId)}
                    >
                      {editMode ? (
                        <div className="flex flex-col h-full justify-between">
                          <div>
                            <h3 className="font-bold text-lg text-gray-800">
                              {notebook.name}
                            </h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                              <Book className="h-4 w-4" />
                              {notebook.wordCount} words
                            </p>
                          </div>
                          <p className="text-sm text-gray-500">
                            Created on: {notebook.createdDate}
                          </p>
                          <div className="absolute top-2 right-2 flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-blue-500 hover:bg-blue-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(notebook);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-500 hover:bg-red-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                openDeleteModal(notebook);
                              }}
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col h-full justify-between">
                          <div>
                            <h3 className="font-bold text-lg text-gray-800 group-hover:text-blue-600 transition-colors">
                              {notebook.name}
                            </h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                              <Book className="h-4 w-4" />
                              {notebook.wordCount} words
                            </p>
                          </div>
                          <p className="text-sm text-gray-500">
                            Created on: {notebook.createdDate}
                          </p>
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                        </div>
                      )}
                    </Card>
                  ))
                )}
              </div>

              {/* Show "View More" button if there are more notebooks to display */}
              {!isLoading &&
                personalNotebooks.length > 3 &&
                !showAllPersonal && (
                  <div className="mt-6 text-center">
                    <Button
                      variant="outline"
                      className="border-blue-200 text-blue-600 hover:bg-blue-50"
                      onClick={toggleShowAllPersonal}
                    >
                      View {personalNotebooks.length - 3} more notebooks{" "}
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
            </div>

            {/* Explore Section with Frame */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-blue-50">
              <div className="mb-6 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Star className="h-6 w-6 text-amber-500" />
                  Explore Notebooks
                </h2>
                <Button
                  variant="outline"
                  className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 flex items-center"
                  onClick={toggleShowAllExplore}
                >
                  {showAllExplore ? "Show Less" : "See All"}
                  {showAllExplore ? (
                    <ChevronDown className="ml-1 h-4 w-4" />
                  ) : (
                    <ChevronRight className="ml-1 h-4 w-4" />
                  )}
                </Button>
              </div>

              {isExploreLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="h-64 bg-slate-50 rounded-xl animate-pulse flex flex-col p-4"
                    >
                      <div className="h-5 w-16 bg-slate-200 rounded-full mb-3"></div>
                      <div className="h-5 bg-slate-200 rounded w-3/4 mb-1"></div>
                      <div className="h-5 bg-slate-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-slate-200 rounded w-1/4 mb-auto"></div>

                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-8 w-8 rounded-full bg-slate-200"></div>
                        <div className="flex flex-col">
                          <div className="h-3 bg-slate-200 rounded w-20 mb-1"></div>
                          <div className="h-2 bg-slate-200 rounded w-12"></div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="h-3 bg-slate-200 rounded w-16"></div>
                        <div className="h-3 bg-slate-200 rounded w-8"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {displayedExploreNotebooks.map((notebook) => (
                      <Card
                        key={notebook.id}
                        className="h-64 p-4 hover:bg-gradient-to-br hover:from-slate-50 hover:to-blue-50 transition-all duration-300 relative shadow-md hover:shadow-xl transform hover:-translate-y-2 border border-gray-100 group overflow-hidden"
                        onClick={() =>
                          navigate(`/flashcards/explore/${notebook.keyword}`)
                        }
                      >
                        <div className="flex flex-col h-full">
                          <div className="mb-2">
                            <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full mb-2">
                              Explore
                            </span>
                            <h3 className="font-bold text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
                              {notebook.title}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                              {notebook.wordCount} words
                            </p>
                          </div>

                          <div className="mt-auto">
                            <div className="flex items-center gap-2 mb-2">
                              <Avatar className="h-8 w-8 bg-gradient-to-br from-blue-400 to-purple-400 text-white">
                                <AvatarFallback className="text-xs">
                                  {notebook.author.substring(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">
                                  {notebook.author}
                                </p>
                                <p className="text-xs text-gray-500">Author</p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between mt-2 text-gray-500">
                              <span className="text-xs">
                                Keyword: {notebook.keyword}
                              </span>
                              <div className="flex items-center gap-1">
                                <Eye className="h-4 w-4" />
                                <span className="text-sm">
                                  {notebook.views.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                      </Card>
                    ))}
                  </div>

                  {/* Show "View More" button if there are more explore notebooks to display */}
                  {exploreNotebooks.length > 5 && !showAllExplore && (
                    <div className="mt-6 text-center">
                      <Button
                        variant="outline"
                        className="border-blue-200 text-blue-600 hover:bg-blue-50"
                        onClick={toggleShowAllExplore}
                      >
                        View {exploreNotebooks.length - 5} more notebooks{" "}
                        <ChevronDown className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-6 mt-8 border border-blue-50">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Star className="h-6 w-6 text-amber-500" />
                Explore Notebooks
              </h2>
              <Button
                variant="outline"
                className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 flex items-center"
                onClick={toggleShowAllExplore}
              >
                {showAllExplore ? "Show Less" : "See All"}
                {showAllExplore ? (
                  <ChevronDown className="ml-1 h-4 w-4" />
                ) : (
                  <ChevronRight className="ml-1 h-4 w-4" />
                )}
              </Button>
            </div>

            {isExploreLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="h-64 bg-slate-50 rounded-xl animate-pulse flex flex-col p-4"
                  >
                    <div className="h-5 w-16 bg-slate-200 rounded-full mb-3"></div>
                    <div className="h-5 bg-slate-200 rounded w-3/4 mb-1"></div>
                    <div className="h-5 bg-slate-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/4 mb-auto"></div>

                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-8 w-8 rounded-full bg-slate-200"></div>
                      <div className="flex flex-col">
                        <div className="h-3 bg-slate-200 rounded w-20 mb-1"></div>
                        <div className="h-2 bg-slate-200 rounded w-12"></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="h-3 bg-slate-200 rounded w-16"></div>
                      <div className="h-3 bg-slate-200 rounded w-8"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {displayedExploreNotebooks.map((notebook) => (
                    <Card
                      key={notebook.id}
                      className="h-64 p-4 hover:bg-gradient-to-br hover:from-slate-50 hover:to-blue-50 transition-all duration-300 relative shadow-md hover:shadow-xl transform hover:-translate-y-2 border border-gray-100 group overflow-hidden"
                      onClick={() =>
                        navigate(`/flashcards/explore/${notebook.keyword}`)
                      }
                    >
                      <div className="flex flex-col h-full">
                        <div className="mb-2">
                          <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full mb-2">
                            Explore
                          </span>
                          <h3 className="font-bold text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
                            {notebook.title}
                          </h3>
                          <p className="text-sm text-gray-500 mt-1">
                            {notebook.wordCount} words
                          </p>
                        </div>

                        <div className="mt-auto">
                          <div className="flex items-center gap-2 mb-2">
                            <Avatar className="h-8 w-8 bg-gradient-to-br from-blue-400 to-purple-400 text-white">
                              <AvatarFallback className="text-xs">
                                {notebook.author.substring(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">
                                {notebook.author}
                              </p>
                              <p className="text-xs text-gray-500">Author</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-2 text-gray-500">
                            <span className="text-xs">
                              Keyword: {notebook.keyword}
                            </span>
                            <div className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              <span className="text-sm">
                                {notebook.views.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                    </Card>
                  ))}
                </div>

                {/* Show "View More" button if there are more explore notebooks to display */}
                {exploreNotebooks.length > 5 && !showAllExplore && (
                  <div className="mt-6 text-center">
                    <Button
                      variant="outline"
                      className="border-blue-200 text-blue-600 hover:bg-blue-50"
                      onClick={toggleShowAllExplore}
                    >
                      View {exploreNotebooks.length - 5} more notebooks{" "}
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}

            <div className="text-center mt-8">
              <p className="text-gray-500 mb-4">
                Sign in to create your own notebooks and save flashcards
              </p>
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
                onClick={() => navigate("/login")}
              >
                Sign In
              </Button>
            </div>
          </div>
        )}

        <ToastContainer />
      </div>
      {/* Modals */}
      <CreateNotebookModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSave={handleCreateNotebook}
        validateDuplicateNotebook={(name) =>
          personalNotebooks.some((notebook) => notebook.name === name)
        }
      />

      <EditNotebookModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSave={(notebookId, name) => handleEditNotebook(notebookId, name)}
        validateDuplicateNotebook={(name) =>
          personalNotebooks.some(
            (notebook) =>
              notebook.name === name &&
              notebook.notebookId !== selectedNotebook?.notebookId
          )
        }
        notebook={
          selectedNotebook
            ? {
                id: selectedNotebook.notebookId,
                title: selectedNotebook.name,
              }
            : null
        }
      />

      <DeleteNotebookModal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        onConfirm={(notebookId) => handleDeleteNotebook(notebookId)}
        notebook={
          selectedNotebook
            ? {
                id: selectedNotebook.notebookId,
                title: selectedNotebook.name,
              }
            : null
        }
      />
    </div>
  );
}
