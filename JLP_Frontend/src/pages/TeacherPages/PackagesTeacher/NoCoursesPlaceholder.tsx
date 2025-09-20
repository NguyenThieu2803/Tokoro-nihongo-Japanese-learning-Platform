import React from "react";

const NoCoursesPlaceholder: React.FC<{ onAddNewCourse: () => void }> = ({
  onAddNewCourse,
}) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center px-4 max-w-md mx-auto">
      {/* Empty state illustration */}
      <div className="mb-6">
        <svg
          className="w-40 h-40 text-blue-100"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="24" height="24" rx="12" fill="currentColor" />
          <path
            d="M7 12L10 15L17 8"
            stroke="#3B82F6"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <h2 className="text-3xl font-bold text-gray-800 mb-3">
        Ready to Start Teaching?
      </h2>

      <p className="text-gray-600 mb-8 text-lg">
        You don't have any courses yet. Create your first course and start
        sharing your knowledge with students!
      </p>

      <button
        onClick={onAddNewCourse}
        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-1"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
          ></path>
        </svg>
        Create Your First Course
      </button>

      <p className="text-gray-400 mt-6 text-sm">
        Need help getting started? Check out our{" "}
        <span className="text-blue-500 cursor-pointer hover:underline">
          teacher guide
        </span>
        .
      </p>
    </div>
  );
};

export default NoCoursesPlaceholder;
