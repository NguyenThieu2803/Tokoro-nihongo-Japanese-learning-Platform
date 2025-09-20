import { getExpertiseColor } from "../../utils/labelColor";
import { Link } from "react-router-dom";
import { useState, useRef } from "react";

export interface TeacherProps {
  teacher: Teacher;
}

export interface Teacher {
  teacherId: string;
  teacherName: string;
  country: string | null;
  description: string | null;
  rating: number;
  avatarUrl: string;
  videoUrl: string;
  expertises: string[];
  courseDetails?: {
    courseCount: number;
    avgPrice: number;
    currency: string;
  };
}

export default function TeacherCard({ teacher }: Readonly<TeacherProps>) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);


  // Check if teacher has video
  const hasVideo = teacher.videoUrl && teacher.videoUrl.trim() !== "";

  // Handle video play/pause toggle
  const toggleVideo = () => {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-md flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
      <div className="relative">
        {hasVideo ? (
          <div
            className="aspect-video relative overflow-hidden cursor-pointer"
            onClick={toggleVideo}
          >
            <video
              ref={videoRef}
              src={teacher.videoUrl}
              className="w-full h-full object-cover"
              preload="metadata"
              muted={!isPlaying}
              controls={isPlaying}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
            >
              Your browser does not support the video tag.
            </video>
            {!isPlaying && (
              <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white bg-opacity-80 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-6 h-6 text-red-600"
              style={{ marginLeft: "2px" }}
            >
                    <path
                      fillRule="evenodd"
                      d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="aspect-video relative overflow-hidden">
            <img
              src={teacher.avatarUrl || "/default-teacher.jpg"}
              alt={teacher.teacherName}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded-md flex items-center">
          <span className="text-yellow-400 mr-1">★</span>
          <span>{teacher.rating.toFixed(1)}</span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        {/* Teacher info section */}
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full overflow-hidden mr-2 border-2 border-red-400">
              <img
                src={teacher.avatarUrl || "/default-teacher.jpg"}
                alt={teacher.teacherName}
                width={40}
                height={40}
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="font-medium">{teacher.teacherName}</h3>
              <p className="text-sm text-gray-500">
                {teacher.country
                  ? `From ${teacher.country}`
                  : "Location not specified"}
              </p>
            </div>
          </div>
        </div>

        {/* About section with fixed height */}
        <div className="mt-3 mb-3 h-[4.5rem]">
          <p className="text-gray-600 text-sm line-clamp-3 overflow-hidden">
            {teacher.description || "No description available"}
          </p>
        </div>

        {/* Stats section */}
        <div className="mt-auto">
          {((teacher.expertises && teacher.expertises.length > 0) ||
            teacher.courseDetails) && (
              <div className="rounded-lg bg-gray-50 p-3 mb-3">
                {/* Expertise tags */}
                {teacher.expertises && teacher.expertises.length > 0 && (
                  <div className="mb-2">
                    <div className="flex items-center mb-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mr-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3 h-3 text-blue-500"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <span className="font-semibold text-xs text-blue-700">
                        Expertise
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 pl-8">
                      {teacher.expertises.map((exp, index) => {
                        const colors = getExpertiseColor(exp);
                        return (
                          <span
                            key={index}
                            className={`${colors.bg} ${colors.text} text-xs font-medium px-2 py-1 rounded-full truncate max-w-[120px]`}
                            title={exp}
                          >
                            {exp}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Second row: Courses and Price */}
                {teacher.courseDetails && (
                  <div
                    className={`${teacher.expertises && teacher.expertises.length > 0
                      ? "border-t pt-2"
                      : ""
                      }`}
                  >
                    <div className="grid grid-cols-2 gap-2">
                      {teacher.courseDetails.courseCount !== undefined && (
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mb-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="w-4 h-4 text-green-500"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                            </svg>
                          </div>
                          <span className="font-semibold text-xs text-green-700">
                            Course(s)
                          </span>
                          <span className="text-sm font-medium">
                            {teacher.courseDetails.courseCount}
                          </span>
                        </div>
                      )}

                      {teacher.courseDetails.avgPrice !== undefined && (
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center mb-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="w-4 h-4 text-purple-500"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                          <span className="font-semibold text-xs text-purple-700">
                            Avg. Price
                          </span>
                          <span className="text-sm font-medium">
                            {Math.round(teacher.courseDetails.avgPrice).toLocaleString()}{" "}
                            {teacher.courseDetails.currency}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

          <Link
            to={`/teachers/${teacher.teacherId}`}
            className="w-full bg-red-500 hover:bg-red-600 text-white flex justify-center items-center py-2 rounded-lg transition-colors duration-200"
          >
            View Detail
          </Link>
        </div>
      </div>
    </div>
  );
}
