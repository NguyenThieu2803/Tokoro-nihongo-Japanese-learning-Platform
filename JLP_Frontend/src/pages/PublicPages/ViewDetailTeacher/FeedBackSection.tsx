import { useState, useEffect } from "react";
import { Star, StarHalf } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { getAllFeedbackByTeacherId } from "../../../apis/publicPortalApis";

interface FeedbackItem {
  feedbackId: string;
  rating: number;
  comment: string;
  studentName: string;
  courseTitle: string;
  createdAt: string;
}

interface FeedbackSectionProps {
  teacherId: string;
}

export const FeedbackSection = ({ teacherId }: FeedbackSectionProps) => {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(5);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        setLoading(true);
        const response = await getAllFeedbackByTeacherId(teacherId);
        if (response.success) {
          // Sort feedbacks by rating (highest first)
          const sortedFeedbacks = [...response.result].sort(
            (a, b) => b.rating - a.rating
          );
          setFeedbacks(sortedFeedbacks);
        } else {
          setError(response.message || "Failed to load feedback");
        }
      } catch (err) {
        setError("An error occurred while fetching feedback");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (teacherId) {
      fetchFeedbacks();
    }
  }, [teacherId]);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 5);
  };

  // Format date to a readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  // Render stars based on rating
  const renderRating = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    // Add full stars
    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star
          key={`full-${i}`}
          className="fill-yellow-400 text-yellow-400 h-5 w-5"
        />
      );
    }

    // Add half star if needed
    if (hasHalfStar) {
      stars.push(
        <StarHalf
          key="half"
          className="fill-yellow-400 text-yellow-400 h-5 w-5"
        />
      );
    }

    // Add empty stars
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="text-gray-300 h-5 w-5" />);
    }

    return stars;
  };

  if (loading) {
    return (
      <div className="py-4 text-center">
        <p>Loading feedback...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-4 text-center text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  if (feedbacks.length === 0) {
    return (
      <div className="py-4 text-center text-gray-500">
        <p>No feedback available for this teacher yet.</p>
      </div>
    );
  }

  // Get visible feedbacks
  const visibleFeedbacks = feedbacks.slice(0, visibleCount);
  const hasMoreToLoad = visibleCount < feedbacks.length;

  return (
    <div className="space-y-6 mt-12">
      <h2 className="text-xl font-bold">Student Feedback</h2>

      <div className="grid grid-cols-1 gap-6">
        {visibleFeedbacks.map((feedback) => (
          <div
            key={feedback.feedbackId}
            className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold">
                  {feedback.studentName || "Anonymous Student"}
                </p>
                <p className="text-sm text-gray-500">
                  Course: {feedback.courseTitle}
                </p>
              </div>
              <p className="text-sm text-gray-500">
                {formatDate(feedback.createdAt)}
              </p>
            </div>

            <div className="flex mb-3">{renderRating(feedback.rating)}</div>

            <p className="text-gray-700">
              {feedback.comment || "No comment provided."}
            </p>
          </div>
        ))}
      </div>

      {hasMoreToLoad && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={handleLoadMore} className="mt-4">
            View More Feedback
          </Button>
        </div>
      )}
    </div>
  );
};

export default FeedbackSection;
