import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EmptyState from "../Room/EmptyState";
import RoomDetail from "../Room/RoomDetail";
import { getAllRoomsByTeacher } from "../../../../apis/teacherPortalApis";
import { APIResponse } from "../../../../apis/api-config";
import { Label } from "../../../../components/ui/label";
import { Switch } from "../../../../components/ui/Switch";
import {
  FiEye,
  FiEyeOff,
  FiChevronDown,
  FiChevronUp,
  FiCheck,
  FiClock,
  FiFilter,
  FiLayers,
  FiArchive,
  FiLifeBuoy,
} from "react-icons/fi";

export interface Room {
  roomId: string;
  teacherId: string;
  learnerId: string;
  courseTitle: string;
  learnerName: string;
  endDate?: string; // Thêm thuộc tính endDate để kiểm tra trạng thái hoàn thành
}

export default function RoomGrid() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [allRooms, setAllRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>("");
  // Load showCompletedCourses from localStorage with default false
  const [showCompletedCourses, setShowCompletedCourses] = useState(() => {
    const saved = localStorage.getItem("teacherShowCompletedCourses");
    return saved ? JSON.parse(saved) : false;
  });
  // Track manually hidden rooms
  const [hiddenRoomIds, setHiddenRoomIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("teacherHiddenRoomIds");
    return saved ? JSON.parse(saved) : [];
  });
  // Track visibility of hidden courses section
  const [showHiddenSection, setShowHiddenSection] = useState(() => {
    const saved = localStorage.getItem("teacherShowHiddenSection");
    return saved ? JSON.parse(saved) : true;
  });

  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();

  // Load rooms when component initializes
  useEffect(() => {
    const fetchAllRooms = async () => {
      try {
        const data: APIResponse<Room[]> = await getAllRoomsByTeacher();
        if (data.success) {
          setAllRooms(data.result);
          filterRooms(data.result, showCompletedCourses, hiddenRoomIds);
        } else {
          setAllRooms([]);
          setRooms([]);
          console.error(data.message);
        }
      } catch (error) {
        console.error("Failed to fetch rooms: ", error);
        setAllRooms([]);
        setRooms([]);
      }
    };

    fetchAllRooms();
  }, [roomId]);

  // Persist showCompletedCourses in localStorage
  useEffect(() => {
    localStorage.setItem(
      "teacherShowCompletedCourses",
      JSON.stringify(showCompletedCourses)
    );
    filterRooms(allRooms, showCompletedCourses, hiddenRoomIds);
  }, [showCompletedCourses, allRooms]);

  // Persist hiddenRoomIds in localStorage
  useEffect(() => {
    localStorage.setItem("teacherHiddenRoomIds", JSON.stringify(hiddenRoomIds));
    filterRooms(allRooms, showCompletedCourses, hiddenRoomIds);
  }, [hiddenRoomIds, allRooms, showCompletedCourses]);

  // Persist hidden section visibility in localStorage
  useEffect(() => {
    localStorage.setItem(
      "teacherShowHiddenSection",
      JSON.stringify(showHiddenSection)
    );
  }, [showHiddenSection]);

  // Filter rooms based on completion status and hidden state
  const filterRooms = (
    roomsList: Room[],
    showCompleted: boolean,
    hiddenIds: string[]
  ) => {
    if (!roomsList?.length) {
      setRooms([]);
      return;
    }

    // First filter out manually hidden rooms
    let filteredRooms = roomsList.filter(
      (room) => !hiddenIds.includes(room.roomId)
    );

    // Then filter based on completion status if needed
    if (!showCompleted) {
      const currentDate = new Date();
      filteredRooms = filteredRooms.filter((room) => {
        if (!room.endDate) return true;
        const endDate = new Date(room.endDate);
        return currentDate <= endDate;
      });
    }

    setRooms(filteredRooms);
  };

  // Handle clicking on a room
  const handleRoomClick = (room: Room) => {
    setSelectedRoomId(room.roomId);
    navigate(`/teacher/students/${room.roomId}`);
  };

  // Toggle visibility of a specific room
  const toggleRoomVisibility = (roomId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (hiddenRoomIds.includes(roomId)) {
      setHiddenRoomIds(hiddenRoomIds.filter((id) => id !== roomId));
    } else {
      setHiddenRoomIds([...hiddenRoomIds, roomId]);
    }
  };

  // Show a hidden room
  const showHiddenRoom = (roomId: string) => {
    setHiddenRoomIds(hiddenRoomIds.filter((id) => id !== roomId));
  };

  return (
    <div className="h-full flex flex-col z-1">
      {allRooms.length !== 0 ? (
        <div className="border border-gray-300 rounded-lg p-3 bg-white shadow-md">
          {/* Header section - more compact */}
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center space-x-2">
              <FiLayers className="text-blue-600 h-6 w-6" />
              <h1 className="text-2xl font-bold">Class Rooms</h1>
            </div>
            <div className="flex items-center space-x-2 bg-gray-100 p-2 rounded-lg">
              <FiFilter className="text-gray-600 h-4 w-4" />
              <Switch
                id="show-completed"
                checked={showCompletedCourses}
                onCheckedChange={setShowCompletedCourses}
                className="data-[state=checked]:bg-blue-600"
              />
              <Label htmlFor="show-completed" className="text-sm font-medium">
                {showCompletedCourses ? (
                  <div className="flex items-center">
                    <FiCheck className="text-green-600 mr-1 h-4 w-4" />
                    <span>All class rooms</span>
                  </div>
                ) : (
                  <div className="flex items-center">
                    <FiClock className="text-orange-600 mr-1 h-4 w-4" />
                    <span>Active only</span>
                  </div>
                )}
              </Label>
            </div>
          </div>

          {/* Room cards - same layout but more compact spacing */}
          {rooms.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {rooms.map((room) => {
                const isCompleted =
                  room.endDate && new Date() >= new Date(room.endDate);

                return (
                  <div
                    key={room.roomId}
                    className={`p-4 border border-gray-200 rounded-lg shadow-sm cursor-pointer transition-all relative ${selectedRoomId === room.roomId
                      ? "bg-blue-100 border-blue-500"
                      : "hover:bg-blue-50"
                      } ${isCompleted ? "border-yellow-500" : ""}`}
                    onClick={() => handleRoomClick(room)}
                  >
                    <div className="font-medium text-gray-800">
                      {room.courseTitle}
                    </div>
                    <div className="text-sm text-gray-500">
                      {room.learnerName}
                    </div>
                    {isCompleted && (
                      <div className="absolute top-2 right-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full flex items-center">
                        <FiCheck className="mr-1 h-3 w-3" />
                        <span>Completed</span>
                      </div>
                    )}

                    {/* Hide button with tooltip */}
                    <div className="absolute bottom-2 right-2">
                      <button
                        className="text-gray-500 hover:text-gray-700 p-1.5 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                        onClick={(e) => toggleRoomVisibility(room.roomId, e)}
                        aria-label="Hide this class room"
                        title="Hide this class room"
                      >
                        <FiEyeOff size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 flex flex-col items-center">
              <FiLifeBuoy className="h-8 w-8 mb-2 text-gray-400" />
              <p>No visible class rooms found.</p>
              {!showCompletedCourses && (
                <button
                  className="mt-2 text-blue-500 hover:text-blue-700 flex items-center"
                  onClick={() => setShowCompletedCourses(true)}
                >
                  <FiEye className="mr-1" />
                  <span>Show completed class rooms</span>
                </button>
              )}
            </div>
          )}

          {/* Hidden Class Rooms Section */}
          {hiddenRoomIds.length > 0 && (
            <div className="mt-4 border-t pt-3">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center">
                  <FiArchive className="text-gray-600 mr-2 h-5 w-5" />
                  <h2 className="text-lg font-medium">Hidden Class Rooms</h2>
                  <span className="ml-2 bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">
                    {hiddenRoomIds.length}
                  </span>
                </div>
                <button
                  onClick={() => setShowHiddenSection(!showHiddenSection)}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                  aria-label={
                    showHiddenSection ? "Hide section" : "Show hidden class rooms"
                  }
                  title={
                    showHiddenSection ? "Hide section" : "Show hidden class rooms"
                  }
                >
                  {showHiddenSection ? (
                    <FiChevronUp size={20} />
                  ) : (
                    <FiChevronDown size={20} />
                  )}
                </button>
              </div>

              {showHiddenSection && (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {allRooms
                    .filter((room) => hiddenRoomIds.includes(room.roomId))
                    .map((room) => {
                      const isCompleted =
                        room.endDate && new Date() >= new Date(room.endDate);

                      return (
                        <div
                          key={room.roomId}
                          className={`p-4 border border-gray-200 rounded-lg shadow-sm cursor-pointer transition-all relative opacity-70 hover:opacity-100 ${isCompleted ? "border-yellow-500" : ""
                            } bg-gray-50`}
                          onClick={() => handleRoomClick(room)}
                        >
                          <div className="font-medium text-gray-800">
                            {room.courseTitle}
                          </div>
                          <div className="text-sm text-gray-500">
                            {room.learnerName}
                          </div>
                          {isCompleted && (
                            <div className="absolute top-2 right-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full flex items-center">
                              <FiCheck className="mr-1 h-3 w-3" />
                              <span>Completed</span>
                            </div>
                          )}

                          {/* Show button with tooltip */}
                          <div className="absolute bottom-2 right-2">
                            <button
                              className="text-blue-500 hover:text-blue-700 p-1.5 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                showHiddenRoom(room.roomId);
                              }}
                              aria-label="Unhide this class room"
                              title="Unhide this class room"
                            >
                              <FiEye size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <EmptyState />
      )}

      {/* Display RoomDetail with minimal margin */}
      {selectedRoomId && (
        <div className="mt-3">
          <RoomDetail roomId={selectedRoomId} />
        </div>
      )}
    </div>
  );
}