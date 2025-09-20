// LearnerRoomDetail.tsx
import React, { useEffect, useState } from "react";
import { FiMail } from "react-icons/fi";
import { getFormattedDate } from "../../../../utils/utils";
import LearnerResourseTab from "../Resourse/LearnerResourse";
import LearnerExamTab from "../Exam/LearnerExamCourse";
import LearnerMeetingTab from "../Meeting/LearnerMeeting";
import LearnerResultTab from "../Result/LearnerResult";
import FeedbackTab from "./FeedbackTab";
import { APIResponse } from "../../../../apis/api-config";
import { getRoomById } from "../../../../apis/teacherPortalApis";
import { showInfoToast } from "../../../../utils/toast"; // Import showInfoToast

interface TabButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
}
export interface Room {
  roomId: string;
  courseTitle: string;
  teacherName: string;
  teacherEmail: string;
  teacherId: string;
  startDate?: string;
  endDate?: string;
}
interface RoomDetail {
  roomId: string;
  courseName: string;
  teacherName: string;
  teacherEmail: string;
  teacherId: string;
  startDate?: string;
  endDate?: string;
}

interface LearnerRoomDetailProps {
  roomId: string;
}

const LearnerRoomDetail: React.FC<LearnerRoomDetailProps> = ({ roomId }) => {
  const [activeTab, setActiveTab] = useState<
    "resource" | "exam" | "result" | "meeting" | "feedback"
  >("resource");
  const [room, setRoom] = useState<RoomDetail | null>(null);

  useEffect(() => {
    const fetchRoomById = async () => {
      const data: APIResponse = await getRoomById(roomId);
      if (data.success) {
        console.log(data.result);
        setRoom(data.result);
      } else {
        console.error(data.message);
      }
    };
    fetchRoomById();
  }, [roomId]);

  const handleContactClick = () => {
    if (room?.teacherEmail) {
      const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
        room.teacherEmail
      )}&su=${encodeURIComponent(
        "Contact about the class"
      )}&body=${encodeURIComponent("Email content here...")}`;

      window.open(gmailUrl, "_blank");
    } else {
      console.error("Not found teacher's email.");
    }
  };

  // Check if course is completed (current date >= endDate)
  const isCourseCompleted = () => {
    if (!room?.endDate) return false;

    const currentDate = new Date();
    const endDate = new Date(room.endDate);
    return currentDate >= endDate;
  };

  // Handle tab selection with course completion check for feedback
  const handleTabClick = (
    tab: "resource" | "exam" | "result" | "meeting" | "feedback"
  ) => {
    if (tab === "feedback" && !isCourseCompleted()) {
      showInfoToast(
        "You need to complete the course before providing feedback."
      );
      return;
    }
    setActiveTab(tab);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Room header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {room?.teacherName}'s Room
            </h1>
            <p className="text-gray-600">
              {room?.startDate ? getFormattedDate(room?.startDate) : ""} to{" "}
              {room?.endDate ? getFormattedDate(room?.endDate) : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              onClick={handleContactClick}
            >
              <FiMail className="inline mr-1" /> Contact
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="flex mt-6 border-b border-gray-200">
          <TabButton
            label="Resource"
            active={activeTab === "resource"}
            onClick={() => handleTabClick("resource")}
          />
          <TabButton
            label="Meeting"
            active={activeTab === "meeting"}
            onClick={() => handleTabClick("meeting")}
          />
          <TabButton
            label="Exam"
            active={activeTab === "exam"}
            onClick={() => handleTabClick("exam")}
          />
          <TabButton
            label="Result"
            active={activeTab === "result"}
            onClick={() => handleTabClick("result")}
          />
          <TabButton
            label="Feedback"
            active={activeTab === "feedback"}
            onClick={() => handleTabClick("feedback")}
          />
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
        {activeTab === "resource" && <LearnerResourseTab />}
        {activeTab === "exam" && <LearnerExamTab />}
        {activeTab === "result" && <LearnerResultTab />}
        {activeTab === "meeting" && <LearnerMeetingTab />}
        {activeTab === "feedback" && room && <FeedbackTab roomId={roomId} />}
      </div>
    </div>
  );
};

const TabButton: React.FC<TabButtonProps> = ({ label, active, onClick }) => (
  <button
    className={`pb-2 px-4 font-medium ${
      active
        ? "text-blue-600 border-b-2 border-blue-600"
        : "text-gray-500 hover:text-gray-700"
    }`}
    onClick={onClick}
  >
    {label}
  </button>
);

export default LearnerRoomDetail;
