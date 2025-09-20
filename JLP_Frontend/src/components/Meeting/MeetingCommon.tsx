// CommonComponents.tsx
import type React from "react";
import { Clock, Video, ExternalLink } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Card } from "../ui/Card";
import { Button } from "../ui/button";

export interface Meeting {
  scheduleId: string;
  title: string;
  startTime: string;
  endTime: string;
  status: "UPCOMING" | "COMPLETED" | "CANCELLED" | "IN_PROGRESS";
  meetingRoomId: string;
}

export const MeetingCard: React.FC<{
  meeting: Meeting;
  currentTime: Date;
  onJoin: (scheduleId: string) => void;
}> = ({ meeting, currentTime, onJoin }) => {
  console.log("MeetingCard props:", meeting, currentTime, onJoin);
  const getStatusColor = (status: Meeting["status"]) => {
    switch (status) {
      case "UPCOMING": return "text-blue-600 bg-blue-50";
      case "IN_PROGRESS": return "text-yellow-600 bg-yellow-50";
      case "COMPLETED": return "text-green-600 bg-green-50";
      case "CANCELLED": return "text-red-600 bg-red-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const formatDateRange = (startTime: string, endTime: string) => {
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);
    const formattedDate = startDate
      .toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" })
      .replace(/(\d+)\/(\d+)\/(\d+)/, "$3/$1/$2");
    const startTimeStr = startDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
    const endTimeStr = endDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
    return `${formattedDate} | ${startTimeStr} - ${endTimeStr}`;
  };

  const getCountdown = (startTime: string) => {
    const start = new Date(startTime).getTime();
    const now = currentTime.getTime();
    const distance = start - now;
    if (distance < 0) return "";
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    return days > 0 ? `Starts in ${days}d ${hours}h` : hours > 0 ? `Starts in ${hours}h ${minutes}m` : `Starts in ${minutes}m`;
  };

  const canJoin = (startTime: string, status: Meeting["status"]) => {
    if (status === "COMPLETED" || status === "CANCELLED") return false;
    const start = new Date(startTime).getTime();
    const now = currentTime.getTime();
    const timeUntilStart = start - now;
    return status === "IN_PROGRESS" || (status === "UPCOMING" && timeUntilStart <= 15 * 60 * 1000);
  };

  return (
    <Card className="p-6 border border-gray-200 hover:border-blue-200 transition-colors">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <h3 className="text-lg font-medium text-gray-900">{meeting.title}</h3>
          <div className="flex items-center text-gray-500">
            <Clock className="mr-2 h-4 w-4" />
            <span>{formatDateRange(meeting.startTime, meeting.endTime)}</span>
          </div>
          {meeting.status === "UPCOMING" && (
            <div className="text-sm font-medium text-blue-600">{getCountdown(meeting.startTime)}</div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
            {meeting.status.replace("_", " ")}
          </span>
          <Button
                  onClick={() => onJoin(meeting.scheduleId)}
                  disabled={!canJoin(meeting.startTime, meeting.status)}
                  className={`${
                    canJoin(meeting.startTime, meeting.status)
                      ? "bg-blue-600 hover:bg-blue-700"
                      : "bg-gray-300 cursor-not-allowed"
                  }`}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Join Meeting
                </Button>
        </div>
      </div>
    </Card>
  );
};

export const EmptyState: React.FC<{ isUpcoming: boolean }> = ({ isUpcoming }) => (
  <div className="text-center py-12 bg-gray-50 rounded-lg">
    <Video className="mx-auto h-12 w-12 text-gray-400" />
    <h3 className="mt-4 text-lg font-medium text-gray-900">No meetings found</h3>
    <p className="mt-2 text-sm text-gray-500">
      {isUpcoming ? "No upcoming meetings scheduled." : "No past meetings available."}
    </p>
  </div>
);

export const MeetingTabs: React.FC<{
  activeMeetings: Meeting[];
  pastMeetings: Meeting[];
  currentTime: Date;
  onJoin: (scheduleId: string) => void;
}> = ({ activeMeetings, pastMeetings, currentTime, onJoin }) => (
  <Tabs defaultValue="upcoming" className="w-full">
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-semibold text-gray-800">Meetings</h2>
      <TabsList>
        <TabsTrigger value="upcoming" className="px-4">
          Upcoming
          {activeMeetings.length > 0 && (
            <span className="ml-2 bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded-full">
              {activeMeetings.length}
            </span>
          )}
        </TabsTrigger>
        <TabsTrigger value="past" className="px-4">
          Past
          {pastMeetings.length > 0 && (
            <span className="ml-2 bg-gray-100 text-gray-800 text-xs font-medium px-2 py-0.5 rounded-full">
              {pastMeetings.length}
            </span>
          )}
        </TabsTrigger>
      </TabsList>
    </div>
    <TabsContent value="upcoming" className="mt-0">
      {activeMeetings.length === 0 ? (
        <EmptyState isUpcoming={true} />
      ) : (
        <div className="space-y-4">
          {activeMeetings.map((meeting) => (
            <MeetingCard key={meeting.startTime} meeting={meeting} currentTime={currentTime} onJoin={onJoin} />
          ))}
        </div>
      )}
    </TabsContent>
    <TabsContent value="past" className="mt-0">
      {pastMeetings.length === 0 ? (
        <EmptyState isUpcoming={false} />
      ) : (
        <div className="space-y-4">
          {pastMeetings.map((meeting) => (
            <MeetingCard key={meeting.startTime} meeting={meeting} currentTime={currentTime} onJoin={onJoin} />
          ))}
        </div>
      )}
    </TabsContent>
  </Tabs>
);