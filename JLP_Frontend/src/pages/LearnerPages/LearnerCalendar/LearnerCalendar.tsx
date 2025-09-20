import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import Schedule, { ISchedule } from "../../../components/Schedule/Schedule";
import { getScheduleByLearner } from "../../../apis/teacherPortalApis";
import { APIResponse } from "../../../apis/api-config";
import { Loader2 } from "lucide-react";

export default function LearnerCalendar() {
  const { userId } = useParams<{ userId: string }>();
  const [events, setEvents] = useState<ISchedule[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScheduleData = async () => {
    if (!userId) return;

    try {
      const data: APIResponse = await getScheduleByLearner(userId);
      console.log("data", data);
      if (data.success) {
        setEvents(data.result);
      }
    } catch (error) {
      console.error("Error fetching schedule data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScheduleData();
    console.log("userId", events);
  }, [userId]);

  console.log("userId", userId);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white">
        <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
        <p className="text-lg text-gray-600 font-medium">
          Loading your schedule...
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Please wait while we fetch your learning calendar
        </p>
      </div>
    );
  }

  return (
    <Schedule
      events={events}
      initialDate={new Date()}
      timeSlotHeight={48}
      minEventHeight={6}
      title="Learning Schedule"
      showLearnerName={true}
      customFields={["teacherName"]}
    />
  );
}
