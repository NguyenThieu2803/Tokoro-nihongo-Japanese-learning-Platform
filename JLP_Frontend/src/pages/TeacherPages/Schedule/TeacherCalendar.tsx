import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Schedule, { ISchedule } from '../../../components/Schedule/Schedule';
import { getScheduleByTeacher } from '../../../apis/teacherPortalApis'; 
import { APIResponse } from '../../../apis/api-config';



export default function TeacherCalendar() {
  const { userId } = useParams<{ userId: string }>();
  const [events, setEvents] = useState<ISchedule[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScheduleData = async () => {
    if (!userId) return;

    try {
      const data:APIResponse = await getScheduleByTeacher(userId);
      console.log("data", data);
      if(data.success){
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
    return <div>Loading schedule...</div>;
  }

  return (
    <Schedule
      events={events}
      initialDate={new Date()}
      timeSlotHeight={48}
      minEventHeight={6}
      title="Teaching Schedule"
      showLearnerName={true}
      customFields={["teacherName"]}
    />
  );
}