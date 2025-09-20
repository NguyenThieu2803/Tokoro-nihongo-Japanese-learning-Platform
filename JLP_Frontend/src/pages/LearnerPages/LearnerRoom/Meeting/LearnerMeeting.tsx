import type React from "react";
import { useEffect, useState } from "react";
import { getMeetings } from "../../../../apis/teacherPortalApis";
import { APIResponse } from "../../../../apis/api-config";
import { MeetingTabs } from "../../../../components/Meeting/MeetingCommon";
import { useNavigate, useParams } from "react-router-dom";

interface Meeting {
  scheduleId: string;
  title: string;
  startTime: string;
  endTime: string;
  status: "UPCOMING" | "COMPLETED" | "CANCELLED" | "IN_PROGRESS";
  meetingRoomId: string;
}

const LearnerMeetingTab: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const data: APIResponse = await getMeetings(roomId as string);
        const processedMeetings = data.result.map((meeting: Meeting) => ({
          ...meeting,
          id: meeting.scheduleId,
        }));
        setMeetings(processedMeetings);
      } catch (error) {
        console.error("Failed to fetch meetings:", error);
      }
    };

    fetchMeetings();
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, [roomId]);

  const handleJoinMeeting = async (scheduleId: string) => {
    try {
      // Append meetingRoomId and scheduleId to the URL
      navigate(`/meeting?scheduleId=${scheduleId}`);
    } catch (error) {
      console.error("Failed to join meeting:", error);
    }
  };

  const activeMeetings = meetings.filter((meeting) =>
    meeting.status === "UPCOMING" || meeting.status === "IN_PROGRESS"
  );
  const pastMeetings = meetings.filter((meeting) =>
    meeting.status === "COMPLETED" || meeting.status === "CANCELLED"
  );

  return (
    <div className="space-y-6 py-4">
      <MeetingTabs
        activeMeetings={activeMeetings}
        pastMeetings={pastMeetings}
        currentTime={currentTime}
        onJoin={handleJoinMeeting}
      />
    </div>
  );
};

export default LearnerMeetingTab;