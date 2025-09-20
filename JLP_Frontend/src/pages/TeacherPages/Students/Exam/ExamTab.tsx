import { useEffect, useState } from "react";
import { Button } from "../../../../components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../../components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../../components/ui/Card";
import { BookOpen, CheckCircle, Clock, PlusCircle } from "lucide-react";
import PublishExamModal from "./PublishExamModal";
import type { APIResponse } from "../../../../apis/api-config";
import {
  getAllExamsByLearner,
  revokeExam,
} from "../../../../apis/teacherPortalApis";
import { AvailableExamsTable } from "./AvailableExamsTable"; // Sử dụng component đã sửa
import { AssignedExamsTable } from "./AssignedExamsTable"; // Giữ lại cho các tab khác
import { Badge } from "../../../../components/ui/badge";
import { useParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../components/ui/dialog";
import { showSuccessToast } from "../../../../utils/toast";
import { ToastContainer } from "react-toastify";

export interface Exam {
  examId: string;
  title: string;
  teacherName: string;
  typeOfExam: string;
  typeOfQuestion: string;
  level: string;
  createdAt: Date;
  timeLimit: number;
  status: string;
  numberOfQuestion: number;
  isPublished?: boolean;
}

export interface PublishData {
  examId: string;
  startDate: Date;
  endDate: Date;
  submittedCount: number;
  allowViewDetail: boolean;
}


const ITEMS_PER_PAGE = 8;

const ExamTab = () => {
  
  const [assignedExams, setAssignedExams] = useState<Exam[]>([]);
  const [availableExams, setAvailableExams] = useState<Exam[]>([]);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [selectedExamIdForPublish, setSelectedExamIdForPublish] = useState<
    string | undefined
  >();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [examIdToDelete, setExamIdToDelete] = useState<string | undefined>(
    undefined
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const [availableCurrentPage, setAvailableCurrentPage] = useState(1);
  const [availableTotalPages, setAvailableTotalPages] = useState(1);
  const [upcomingCurrentPage, setUpcomingCurrentPage] = useState(1);
  const [upcomingTotalPages, setUpcomingTotalPages] = useState(1);
  const [inProgressCurrentPage, setInProgressCurrentPage] = useState(1);
  const [inProgressTotalPages, setInProgressTotalPages] = useState(1);
  const [finishedCurrentPage, setFinishedCurrentPage] = useState(1);
  const [finishedTotalPages, setFinishedTotalPages] = useState(1);
  const { roomId } = useParams<{ roomId: string }>();

  useEffect(() => {
    const fetchAllExams = async () => {
      console.log("Fetching exams data with refreshTrigger:", refreshTrigger);
      if (!roomId && !roomId) {
        console.error("No valid room ID found");
        return;
      }
      try {
        console.log("Fetching exams data...:", roomId || "");
        const data: APIResponse = await getAllExamsByLearner(
          roomId || ""
        );
        if (data.success) {
          const examsFromApi = data.result.map((exam: any) => ({
            examId: exam.examId,
            title: exam.title,
            teacherName: exam.teacherName,
            typeOfExam: exam.typeOfExam,
            typeOfQuestion: exam.typeOfQuestion,
            level: exam.level,
            createdAt: new Date(exam.createdAt),
            timeLimit: exam.timeLimit,
            status: exam.status.toLowerCase(),
            numberOfQuestion: exam.numberOfQuestion,
            isPublished: exam.status !== "available",
          }));

          setAvailableExams(
            examsFromApi.filter((exam: Exam) => exam.status === "available")
          );
          setAssignedExams(
            examsFromApi.filter(
              (exam: Exam) =>
                exam.status === "upcoming" ||
                exam.status === "in-progress" ||
                exam.status === "completed"
            )
          );
        } else {
          console.error("Failed to fetch exams", data.message);
        }
      } catch (error) {
        console.error("Failed to fetch exams data", error);
      }
    };
    fetchAllExams();
  }, [refreshTrigger, roomId]);

  const filterAndPaginateExams = (
    exams: Exam[],
    status: string,
    page: number
  ) => {
    const filteredExams = exams.filter((exam) => exam.status === status);
    const totalPages = Math.max(
      1,
      Math.ceil(filteredExams.length / ITEMS_PER_PAGE)
    );
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return {
      exams: filteredExams.slice(startIndex, endIndex),
      totalPages,
    };
  };

  const getUpcomingExams = () => {
    const { exams, totalPages } = filterAndPaginateExams(
      assignedExams,
      "upcoming",
      upcomingCurrentPage
    );
    if (upcomingTotalPages !== totalPages) setUpcomingTotalPages(totalPages);
    return exams;
  };

  const getInProgressExams = () => {
    const { exams, totalPages } = filterAndPaginateExams(
      assignedExams,
      "in-progress",
      inProgressCurrentPage
    );
    if (inProgressTotalPages !== totalPages)
      setInProgressTotalPages(totalPages);
    return exams;
  };

  const getFinishedExams = () => {
    const { exams, totalPages } = filterAndPaginateExams(
      assignedExams,
      "completed",
      finishedCurrentPage
    );
    if (finishedTotalPages !== totalPages) setFinishedTotalPages(totalPages);
    return exams;
  };

  const getAvailableExams = () => {
    const filteredExams = availableExams.filter(
      (exam) => exam.status === "available"
    );
    const totalPages = Math.max(
      1,
      Math.ceil(filteredExams.length / ITEMS_PER_PAGE)
    );
    if (availableTotalPages !== totalPages) setAvailableTotalPages(totalPages);
    const startIndex = (availableCurrentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredExams.slice(startIndex, endIndex);
  };

  const countExamsByStatus = (status: string) => {
    return assignedExams.filter((exam) => exam.status === status).length;
  };

  const countAvailableExams = () => {
    return availableExams.filter((exam) => exam.status === "available").length;
  };

  const handlePublishClick = (examId: string) => {
    setSelectedExamIdForPublish(examId);
    setIsPublishModalOpen(true);
  };

  const handlePublish = async (publishData: PublishData) => {
    try {
      console.log("Publishing exam:", publishData);
      setRefreshTrigger((prev) => prev + 1);
      setIsPublishModalOpen(false);
      setSelectedExamIdForPublish(undefined);
      setAvailableCurrentPage(1); // Reset về trang 1 sau khi publish
    } catch (error) {
      console.error("Failed to publish exam", error);
    }
  };

  const handleDeleteExam = (examId: string) => {
    setExamIdToDelete(examId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteExam = async () => {
    if (!examIdToDelete || !roomId) {
      console.error("Exam ID or Room ID is undefined");
      setIsDeleteDialogOpen(false);
      return;
    }

    setIsDeleting(true);
    try {
      const data: APIResponse = await revokeExam(roomId, examIdToDelete);
      if (data.success) {
        showSuccessToast(data.message || "Deleted exam successfully");
        setRefreshTrigger((prev) => prev + 1);
      } else {
        console.error("Failed to delete exam", data.message);
      }
    } catch (error) {
      console.error("Failed to delete exam", error);
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      setExamIdToDelete(undefined);
    }
  };

  const handleClosePublishModal = () => {
    setIsPublishModalOpen(false);
    setSelectedExamIdForPublish(undefined);
  };

  const handleNextPage = (tabName: string) => {
    switch (tabName) {
      case "available":
        if (availableCurrentPage < availableTotalPages)
          setAvailableCurrentPage(availableCurrentPage + 1);
        break;
      case "upcoming":
        if (upcomingCurrentPage < upcomingTotalPages)
          setUpcomingCurrentPage(upcomingCurrentPage + 1);
        break;
      case "in-progress":
        if (inProgressCurrentPage < inProgressTotalPages)
          setInProgressCurrentPage(inProgressCurrentPage + 1);
        break;
      case "finished":
        if (finishedCurrentPage < finishedTotalPages)
          setFinishedCurrentPage(finishedCurrentPage + 1);
        break;
    }
  };

  const handlePreviousPage = (tabName: string) => {
    switch (tabName) {
      case "available":
        if (availableCurrentPage > 1)
          setAvailableCurrentPage(availableCurrentPage - 1);
        break;
      case "upcoming":
        if (upcomingCurrentPage > 1)
          setUpcomingCurrentPage(upcomingCurrentPage - 1);
        break;
      case "in-progress":
        if (inProgressCurrentPage > 1)
          setInProgressCurrentPage(inProgressCurrentPage - 1);
        break;
      case "finished":
        if (finishedCurrentPage > 1)
          setFinishedCurrentPage(finishedCurrentPage - 1);
        break;
    }
  };

  const onPageChangeAvailable = (page: number) => setAvailableCurrentPage(page);
  const onPageChangeUpcoming = (page: number) => setUpcomingCurrentPage(page);
  const onPageChangeInProgress = (page: number) =>
    setInProgressCurrentPage(page);
  const onPageChangeFinished = (page: number) => setFinishedCurrentPage(page);

  const upcomingExams = getUpcomingExams();
  const inProgressExams = getInProgressExams();
  const finishedExams = getFinishedExams();
  const availableExamsFiltered = getAvailableExams();

  return (
    <div className="space-y-6">
      <ToastContainer />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Exam Management</h2>
          <p className="text-muted-foreground">
            Manage, publish and track exams for your class
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Available Exams
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{countAvailableExams()}</div>
            <p className="text-xs text-muted-foreground">
              Exams ready to be published
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {countExamsByStatus("in-progress")}
            </div>
            <p className="text-xs text-muted-foreground">
              Active exams being taken
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {countExamsByStatus("completed")}
            </div>
            <p className="text-xs text-muted-foreground">
              Finished exams with results
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="available" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
          <TabsTrigger value="available">
            Available
            {countAvailableExams() > 0 && (
              <Badge variant="secondary" className="ml-2">
                {countAvailableExams()}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="upcoming">
            Upcoming
            {countExamsByStatus("upcoming") > 0 && (
              <Badge variant="secondary" className="ml-2">
                {countExamsByStatus("upcoming")}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="in-progress">
            In Progress
            {countExamsByStatus("in-progress") > 0 && (
              <Badge variant="secondary" className="ml-2">
                {countExamsByStatus("in-progress")}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="finished">
            Finished
            {countExamsByStatus("completed") > 0 && (
              <Badge variant="secondary" className="ml-2">
                {countExamsByStatus("completed")}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Available Exams</CardTitle>
                <CardDescription>
                  Exams ready to be published to students
                </CardDescription>
              </div>
              <Button
                onClick={() => setIsPublishModalOpen(true)}
                size="sm"
                className="gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                Publish
              </Button>
            </CardHeader>
            <CardContent>
              {availableExams.length > 0 ? (
                <>
                  <AvailableExamsTable
                    exams={availableExamsFiltered}
                    currentPage={availableCurrentPage}
                    totalPages={availableTotalPages}
                    onClickPublish={handlePublishClick} // Đảm bảo tên prop khớp với AvailableExamsTable
                    onNextPage={() => handleNextPage("available")}
                    onPreviousPage={() => handlePreviousPage("available")}
                    onPageChange={onPageChangeAvailable}
                  />
                </>
              ) : (
                <div className="flex h-[200px] items-center justify-center rounded-md border border-dashed">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      No available exams found
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Create new exams to publish them to students
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Exams</CardTitle>
              <CardDescription>
                Exams that are scheduled but not yet active
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AssignedExamsTable
                exams={upcomingExams}
                title="Upcoming"
                currentPage={upcomingCurrentPage}
                totalPages={upcomingTotalPages}
                onDelete={handleDeleteExam}
                onNextPage={() => handleNextPage("upcoming")}
                onPreviousPage={() => handlePreviousPage("upcoming")}
                onPageChange={onPageChangeUpcoming}
                isDeleting={isDeleting}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="in-progress" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>In Progress Exams</CardTitle>
              <CardDescription>
                Currently active exams that students can take
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AssignedExamsTable
                exams={inProgressExams}
                title="In Progress"
                currentPage={inProgressCurrentPage}
                totalPages={inProgressTotalPages}
                onDelete={handleDeleteExam}
                onNextPage={() => handleNextPage("in-progress")}
                onPreviousPage={() => handlePreviousPage("in-progress")}
                onPageChange={onPageChangeInProgress}
                isDeleting={isDeleting}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finished" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Finished Exams</CardTitle>
              <CardDescription>
                Completed exams with results available
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AssignedExamsTable
                exams={finishedExams}
                title="Finished"
                currentPage={finishedCurrentPage}
                totalPages={finishedTotalPages}
                onDelete={handleDeleteExam}
                onNextPage={() => handleNextPage("finished")}
                onPreviousPage={() => handlePreviousPage("finished")}
                onPageChange={onPageChangeFinished}
                isDeleting={isDeleting}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {isPublishModalOpen && (
        <PublishExamModal
          isOpen={isPublishModalOpen}
          onClose={handleClosePublishModal}
          availableExams={availableExams.filter(
            (exam) => exam.status === "available"
          )}
          onPublish={handlePublish}
          preSelectedExamId={selectedExamIdForPublish}
        />
      )}

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this exam? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteExam}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExamTab;
