import React, { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";
import { FiStar, FiEdit, FiTrash2, FiLoader } from "react-icons/fi";
import {
  createFeedback,
  updateFeedback,
  deleteFeedback,
  getAllFeedbacksFromLearner,
} from "../../../../apis/publicPortalApis";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../components/ui/dialog";
import { Button } from "../../../../components/ui/button";
import { Textarea } from "../../../../components/ui/textarea";
import { Label } from "../../../../components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../../components/ui/alert-dialog";

interface Feedback {
  feedbackId: string;
  rating: number;
  comment: string;
  studentName: string;
  courseTitle: string;
  createdAt: string;
}

interface FeedbackTabProps {
  roomId: string;
}

const FeedbackTab: React.FC<FeedbackTabProps> = ({ roomId }) => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [currentFeedbackId, setCurrentFeedbackId] = useState<string | null>(
    null
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [feedbackToDelete, setFeedbackToDelete] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchFeedbacks();
  }, [roomId]);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const response = await getAllFeedbacksFromLearner(roomId);
      if (response.success) {
        setFeedbacks(response.result);
      } else {
        setError(response.message || "Failed to fetch feedbacks");
      }
    } catch (err) {
      setError("An error occurred while fetching feedbacks");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetFeedbackForm = () => {
    setRating(0);
    setFeedback("");
    setCurrentFeedbackId(null);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      resetFeedbackForm();
    }
    setIsDialogOpen(open);
  };

  const handleEditFeedback = (feedbackItem: Feedback) => {
    setRating(feedbackItem.rating);
    setFeedback(feedbackItem.comment);
    setCurrentFeedbackId(feedbackItem.feedbackId);
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (feedbackId: string) => {
    setFeedbackToDelete(feedbackId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (feedbackToDelete) {
      try {
        setIsDeleting(true);
        const response = await deleteFeedback(feedbackToDelete);
        if (response.success) {
          setFeedbacks(
            feedbacks.filter((f) => f.feedbackId !== feedbackToDelete)
          );
        } else {
          setError(response.message || "Failed to delete feedback");
        }
      } catch (err) {
        setError("An error occurred while deleting feedback");
        console.error(err);
      } finally {
        setIsDeleteDialogOpen(false);
        setFeedbackToDelete(null);
        setIsDeleting(false);
      }
    }
  };

  const handleSubmitFeedback = async () => {
    if (rating === 0) {
      alert("Please select a rating");
      return;
    }

    const feedbackData = {
      rating,
      comment: feedback,
    };

    try {
      setIsSubmitting(true);
      let response;

      if (currentFeedbackId) {
        // Update existing feedback
        response = await updateFeedback(currentFeedbackId, feedbackData);
      } else {
        // Create new feedback
        response = await createFeedback(feedbackData, roomId);
      }

      if (response.success) {
        // Refresh feedbacks after submission
        fetchFeedbacks();

        // Reset form and close dialog
        resetFeedbackForm();
        setIsDialogOpen(false);
      } else {
        setError(response.message || "Failed to submit feedback");
      }
    } catch (err) {
      setError("An error occurred while submitting feedback");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date);
    } catch {
      return "Invalid date";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Course Feedback</h2>
        <Button onClick={() => setIsDialogOpen(true)}>Add Feedback</Button>
      </div>

      {/* Feedback Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {currentFeedbackId ? "Edit Feedback" : "Add Feedback"}
            </DialogTitle>
            <DialogDescription>
              Share your thoughts about this course
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rating" className="font-medium">
                Rating
              </Label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="text-2xl focus:outline-none transition-colors"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                  >
                    {star <= (hoveredRating || rating) ? (
                      <FaStar className="text-yellow-400" />
                    ) : (
                      <FiStar className="text-gray-300" />
                    )}
                  </button>
                ))}
                <span className="ml-2 text-sm text-gray-500">
                  {rating > 0 ? `${rating} of 5 stars` : "Select rating"}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="feedback" className="font-medium">
                Your Feedback
              </Label>
              <Textarea
                id="feedback"
                placeholder="What did you like or dislike about this course? Any suggestions for improvement?"
                className="min-h-[120px]"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => handleDialogOpenChange(false)}
              className="mr-2"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitFeedback}
              disabled={isSubmitting}
              className="flex items-center gap-2"
            >
              {isSubmitting && <FiLoader className="animate-spin" />}
              {currentFeedbackId ? "Update" : "Submit"} Feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              feedback.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="flex items-center gap-2"
            >
              {isDeleting && <FiLoader className="animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Feedback List */}
      {loading ? (
        <div className="text-center py-8">Loading feedbacks...</div>
      ) : error ? (
        <div className="text-center py-8 text-red-500">{error}</div>
      ) : feedbacks.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No feedbacks yet. Be the first to provide feedback!
        </div>
      ) : (
        <div className="space-y-4">
          {feedbacks.map((feedbackItem) => (
            <div
              key={feedbackItem.feedbackId}
              className="bg-white p-4 rounded-lg shadow-sm border border-gray-200"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star}>
                          {star <= feedbackItem.rating ? (
                            <FaStar className="text-yellow-400" />
                          ) : (
                            <FiStar className="text-gray-300" />
                          )}
                        </span>
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-500">
                      {formatDate(feedbackItem.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2">{feedbackItem.comment}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditFeedback(feedbackItem)}
                    className="p-1 text-blue-600 hover:text-blue-800"
                  >
                    <FiEdit />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(feedbackItem.feedbackId)}
                    className="p-1 text-red-600 hover:text-red-800"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbackTab;
