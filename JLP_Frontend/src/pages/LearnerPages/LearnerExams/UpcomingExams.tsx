
function UpcomingExams() {
  // Sample upcoming exams data
  const upcomingExams = [
    {
      id: 1,
      title: "JLPT N5 Practice Test",
      date: "November 15, 2023",
      time: "10:00 AM - 12:00 PM",
      duration: "2 hours",
      status: "Ready",
    },
    {
      id: 2,
      title: "Kanji Recognition Quiz",
      date: "November 20, 2023",
      time: "2:00 PM - 3:00 PM",
      duration: "1 hour",
      status: "Not yet available",
    },
    {
      id: 3,
      title: "Japanese Grammar Assessment",
      date: "November 28, 2023",
      time: "3:30 PM - 5:30 PM",
      duration: "2 hours",
      status: "Not yet available",
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <p className="text-gray-600">Here you can find all your upcoming exams and assessments.</p>
      </div>

      {upcomingExams.length > 0 ? (
        <div className="space-y-4">
          {upcomingExams.map((exam) => (
            <div key={exam.id} className="border border-gray-200 p-4 rounded-lg hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-lg text-gray-800">{exam.title}</h3>
                  <div className="mt-1 text-sm text-gray-600">
                    <p>Date: {exam.date}</p>
                    <p>Time: {exam.time}</p>
                    <p>Duration: {exam.duration}</p>
                  </div>
                </div>
                <div>
                  <span className={`text-sm px-3 py-1 rounded-full ${
                    exam.status === 'Ready' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {exam.status}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button 
                  disabled={exam.status !== 'Ready'} 
                  className={`px-4 py-2 rounded-md ${
                    exam.status === 'Ready'
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {exam.status === 'Ready' ? 'Take Exam' : 'Not Available'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-gray-500">No upcoming exams found.</p>
        </div>
      )}
    </div>
  );
}

export default UpcomingExams;
