import { useState, useEffect } from "react";
import {
  Search,
  MapPin,
  Grid,
  Download,
  Filter,
  BinaryIcon as NonBinary,
  Eye,
  Pencil,
  Loader2,
  Lock,
  Unlock,
  Users,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../../components/ui/select";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Avatar, AvatarImage } from "../../../components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Checkbox } from "../../../components/ui/checkbox";
import { saveAs } from "file-saver";
import { ViewLearnerModal } from "../../../components/Admin/Learner/view-learner-modal";
import { DeleteLearnerDialog } from "../../../components/Admin/Learner/delete-learner-dialog";
import { toast, ToastContainer } from "react-toastify";
import { showSuccessToast } from "../../../utils/toast";
import { getAllLearner, lockLearner } from "../../../apis/manage-learner";
import { EditLearnerModal } from "../../../components/Admin/Learner/edit-learner-modal";
import { Badge } from "../../../components/ui/badge";

interface Learner {
  userId: string;
  firstName: string;
  lastName: string;
  gender: boolean | null;
  phoneNumber: string | null;
  address: string | null;
  country: string | null;
  email: string;
  avatar: string;
  status: boolean;
}

function convertToCSV(data: Learner[]) {
  const headers = [
    "ID",
    "Họ",
    "Tên",
    "Email",
    "Giới tính",
    "Số điện thoại",
    "Địa chỉ",
    "Quốc gia",
  ];
  let csvContent = headers.join(",") + "\n";
  data.forEach((item) => {
    const row = [
      item.userId,
      `"${item.lastName || ""}"`,
      `"${item.firstName || "Unknown"}"`,
      item.email,
      item.gender === true
        ? "Male"
        : item.gender === false
        ? "Female"
        : "Không xác định",
      item.phoneNumber || "Không có",
      `"${item.address || "Không xác định"}"`,
      item.country || "Không xác định",
    ];
    csvContent += row.join(",") + "\n";
  });
  return csvContent;
}

function exportToExcel(data: Learner[]) {
  const csvContent = convertToCSV(data);
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  const date = new Date();
  const formattedDate = `${date.getDate()}-${
    date.getMonth() + 1
  }-${date.getFullYear()}`;
  const fileName = `danh-sach-hoc-vien-${formattedDate}.csv`;
  saveAs(blob, fileName);
}

export default function LearnerManage() {
  const [learners, setLearners] = useState<Learner[]>([]);
  const [selectedLearners, setSelectedLearners] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // State cho các modal
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [currentLearner, setCurrentLearner] = useState<Learner | null>(null);
  const [learnerToDelete, setLearnerToDelete] = useState<string | null>(null);

  const fetchLearners = async () => {
    try {
      setIsLoading(true);
      const response = await getAllLearner();
      setLearners(response.result);
    } catch (error) {
      toast.error("Unable to load student list");
      console.error("Error fetching learners:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLearners();
  }, []);

  const handleSelectAll = () => {
    if (selectedLearners.length === filteredLearners.length) {
      setSelectedLearners([]);
    } else {
      setSelectedLearners(filteredLearners.map((learner) => learner.userId));
    }
  };

  const handleSelectLearner = (userId: string) => {
    setSelectedLearners((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const filteredLearners = learners.filter((learner) => {
    const fullName = `${learner.lastName || ""} ${learner.firstName || ""}`;
    const matchesSearch =
      fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      learner.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      learner.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      false;

    const matchesGender =
      genderFilter === "All" ||
      (genderFilter === "Male" && learner.gender === true) ||
      (genderFilter === "Female" && learner.gender === false);
    return matchesSearch && matchesGender;
  });

  const totalPages = Math.ceil(filteredLearners.length / rowsPerPage);
  const paginatedLearners = filteredLearners.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleViewDetails = (learner: Learner) => {
    setCurrentLearner(learner);
    setViewModalOpen(true);
  };

  const handleEdit = (learner: Learner) => {
    setCurrentLearner(learner);
    setEditModalOpen(true);
  };

  const handleEditSave = async () => {
    await fetchLearners();
    setEditModalOpen(false);
    showSuccessToast("Learner updated successfully");
  };

  const handleDeleteConfirm = (userId: string) => {
    setLearnerToDelete(userId);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (learnerToDelete) {
      try {
        setIsProcessing(true);
        await lockLearner(learnerToDelete);
        setLearners((prev) =>
          prev.map((learner) =>
            learner.userId === learnerToDelete
              ? { ...learner, status: !learner.status }
              : learner
          )
        );
        setDeleteDialogOpen(false);
        showSuccessToast("Change status account successfully");
      } catch (error) {
        toast.error("Failed to change learner account status");
        console.error("Error changing learner status:", error);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
          <p className="text-lg font-medium text-gray-600">
            Loading learners...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-6 px-4 md:px-6 max-w-[1400px] mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Users className="h-6 w-6 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            Learner Management
          </h1>
        </div>
        <Badge
          variant="outline"
          className="px-3 py-1 bg-blue-50 text-blue-600 border-blue-200"
        >
          {filteredLearners.length} Learners
        </Badge>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, email or address..."
                className="pl-9 w-full bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Select value={genderFilter} onValueChange={setGenderFilter}>
              <SelectTrigger className="w-[180px] bg-gray-50 border-gray-200">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-700">Gender: {genderFilter}</span>
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            className="flex items-center gap-2 bg-green-50 text-green-600 border-green-200 hover:bg-green-100 hover:text-green-700 transition-colors"
            onClick={() => exportToExcel(filteredLearners)}
            disabled={isProcessing}
          >
            <Download className="h-4 w-4" />
            <span>Export data</span>
          </Button>
        </div>

        <div className="border rounded-xl overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow className="hover:bg-gray-50/80">
                <TableHead className="w-12 text-gray-700">
                  <Checkbox
                    checked={
                      selectedLearners.length === filteredLearners.length &&
                      filteredLearners.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                    disabled={isProcessing}
                    className="border-gray-300"
                  />
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Learner
                </TableHead>
                <TableHead className="hidden md:table-cell text-gray-700 font-semibold">
                  Address
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Gender
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Phone number
                </TableHead>
                <TableHead className="text-center w-[140px] text-gray-700 font-semibold">
                  Operation
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedLearners.map((learner) => (
                <TableRow
                  key={learner.userId}
                  className="hover:bg-blue-50/30 transition-colors"
                >
                  <TableCell>
                    <Checkbox
                      checked={selectedLearners.includes(learner.userId)}
                      onCheckedChange={() =>
                        handleSelectLearner(learner.userId)
                      }
                      disabled={isProcessing}
                      className="border-gray-300"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border-2 border-gray-100 shadow-sm">
                        <AvatarImage
                          src={learner.avatar || "/placeholder.svg"}
                          alt={`${learner.lastName} ${learner.firstName}`}
                        />
                      </Avatar>
                      <div>
                        <div className="font-medium text-gray-800">{`${
                          learner.lastName || ""
                        } ${learner.firstName || "Unknown"}`}</div>
                        <div className="text-sm text-gray-500">
                          {learner.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        {learner.address || "Not determined"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <div
                        className={`p-1 rounded-full ${
                          learner.gender === true
                            ? "bg-blue-100"
                            : learner.gender === false
                            ? "bg-pink-100"
                            : "bg-gray-100"
                        }`}
                      >
                        <NonBinary
                          className={`h-3.5 w-3.5 ${
                            learner.gender === true
                              ? "text-blue-500"
                              : learner.gender === false
                              ? "text-pink-500"
                              : "text-gray-500"
                          }`}
                        />
                      </div>
                      <span className="text-gray-700">
                        {learner.gender === true
                          ? "Male"
                          : learner.gender === false
                          ? "Female"
                          : "Not determined"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-gray-700">
                      {learner.phoneNumber || "Not have"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 rounded-full hover:bg-blue-100 hover:text-blue-600"
                        onClick={() => handleViewDetails(learner)}
                        disabled={isProcessing}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 rounded-full hover:bg-amber-100 hover:text-amber-600"
                        onClick={() => handleEdit(learner)}
                        disabled={isProcessing}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`h-8 w-8 p-0 rounded-full ${
                          learner.status
                            ? "hover:bg-red-100 hover:text-red-600"
                            : "hover:bg-green-100 hover:text-green-600"
                        }`}
                        onClick={() => handleDeleteConfirm(learner.userId)}
                        disabled={isProcessing}
                      >
                        {isProcessing && learner.userId === learnerToDelete ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : learner.status ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <Unlock className="h-4 w-4 text-green-500" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedLearners.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="h-8 w-8 text-gray-300" />
                      <p className="text-gray-500">No learners found</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
          <div className="text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg">
            Showing{" "}
            <span className="font-medium text-gray-700">
              {paginatedLearners.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-700">
              {filteredLearners.length}
            </span>{" "}
            learners
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-lg border-gray-200"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1 || isProcessing}
            >
              {"<"}
            </Button>

            <div className="flex items-center">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNumber = i + 1;
                return (
                  <Button
                    key={pageNumber}
                    variant={pageNumber === currentPage ? "default" : "outline"}
                    size="icon"
                    className={`h-9 w-9 rounded-lg ${
                      pageNumber === currentPage
                        ? "bg-blue-500 text-white hover:bg-blue-600"
                        : "border-gray-200"
                    }`}
                    onClick={() => setCurrentPage(pageNumber)}
                    disabled={isProcessing}
                  >
                    {pageNumber}
                  </Button>
                );
              })}

              {totalPages > 5 && (
                <span className="px-2 text-gray-500">...</span>
              )}
            </div>

            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-lg border-gray-200"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages || isProcessing}
            >
              {">"}
            </Button>

            <Select
              value={rowsPerPage.toString()}
              onValueChange={(value) => {
                setRowsPerPage(Number.parseInt(value));
                setCurrentPage(1);
              }}
              disabled={isProcessing}
            >
              <SelectTrigger className="w-[110px] ml-2 bg-gray-50 border-gray-200">
                <div className="flex items-center gap-1">
                  <Grid className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-700">{rowsPerPage} rows</span>
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 rows</SelectItem>
                <SelectItem value="10">10 rows</SelectItem>
                <SelectItem value="20">20 rows</SelectItem>
                <SelectItem value="50">50 rows</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <ToastContainer />
      <ViewLearnerModal
        open={viewModalOpen}
        onOpenChange={setViewModalOpen}
        learner={currentLearner}
      />
      <EditLearnerModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        learner={currentLearner}
        onSave={handleEditSave}
      />
      <DeleteLearnerDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
      />
    </div>
  );
}
