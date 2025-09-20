// components/RoomDetail.tsx
import React, { useEffect, useState } from "react";
import { FiMail } from "react-icons/fi";
import { APIResponse } from "../../../../apis/api-config";
import { getRoomById } from "../../../../apis/teacherPortalApis";
import { getFormattedDate } from "../../../../utils/utils";
import ExamTab from "../Exam/ExamTab";
import ResourceTab from "../Resource/ResourceTab ";
import ResultTab from "../Result/ExamResultTab";
import MeetingsTab from "../Meetings/MeetingsTab";

interface TabButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

interface RoomDetail {
  roomId: string;
  learnerName: string;
  courseName: string;
  startDate: string;
  endDate: string;
  learnerEmail: string;
}

interface RoomDetailProps {
  roomId: string;
}

const RoomDetail: React.FC<RoomDetailProps> = ({ roomId }) => {
  const [activeTab, setActiveTab] = useState<
    "resource" | "exam" | "result" | "meeting"
  >("resource");
  const [room, setRoom] = useState<RoomDetail | null>(null);
  useEffect(() => {
    const fetchRoomById = async () => {
      const data: APIResponse = await getRoomById(roomId);
      if (data.success) {
        // console.log(data.result);
        setRoom(data.result);
      } else {
        console.error(data.message);
      }
    };
    fetchRoomById();
  }, [roomId]);
  const handleContactClick = () => {
    if (room?.learnerEmail) {
      const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
        room.learnerEmail
      )}&su=${encodeURIComponent(
        "Contact about the class"
      )}&body=${encodeURIComponent("Email content here...")}`;

      window.open(gmailUrl, "_blank");
    } else {
      console.error("Not found email");
    }
  };
  return (
    <div className="flex-1 flex flex-col overflow-hidden border border-gray-200 rounded-lg bg-white shadow-sm">
      {/* Room header - more compact */}
      <div className="bg-white border-b border-gray-200 py-3 px-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {room?.learnerName}'s Room
            </h1>
            <p className="text-gray-600">
              {room?.startDate ? getFormattedDate(room?.startDate) : ""} to{" "}
              {room?.endDate ? getFormattedDate(room?.endDate) : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700"
              onClick={handleContactClick}
            >
              <FiMail className="inline mr-1" /> Contact
            </button>
          </div>
        </div>

        {/* Navigation tabs - more compact */}
        <div className="flex mt-3 border-b border-gray-200">
          <TabButton
            label="Resource"
            active={activeTab === "resource"}
            onClick={() => setActiveTab("resource")}
          />
          <TabButton
            label="Meeting"
            active={activeTab === "meeting"}
            onClick={() => setActiveTab("meeting")}
          />
          <TabButton
            label="Exam"
            active={activeTab === "exam"}
            onClick={() => setActiveTab("exam")}
          />
          <TabButton
            label="Result"
            active={activeTab === "result"}
            onClick={() => setActiveTab("result")}
          />
        </div>
      </div>

      {/* Tab content - optimized padding */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {activeTab === "resource" && <ResourceTab />}
        {activeTab === "exam" && <ExamTab />}
        {activeTab === "result" && <ResultTab />}
        {activeTab === "meeting" && <MeetingsTab />}
      </div>
    </div>
  );
};

const TabButton: React.FC<TabButtonProps> = ({ label, active, onClick }) => (
  <button
    className={`pb-2 px-4 font-medium ${active
        ? "text-blue-600 border-b-2 border-blue-600"
        : "text-gray-500 hover:text-gray-700"
      }`}
    onClick={onClick}
  >
    {label}
  </button>
);

export default RoomDetail;
