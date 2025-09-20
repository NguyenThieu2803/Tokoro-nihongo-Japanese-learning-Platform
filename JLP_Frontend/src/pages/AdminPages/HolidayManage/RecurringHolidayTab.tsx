import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Label } from "../../../components/ui/label";
import {
  Pencil,
  Trash2,
  Plus,
  CalendarClock,
  Search,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { showInfoToast, showWarningToast } from "../../../utils/toast";
import {
  createHolidaySchema,
  holidayFormSchema,
} from "../../../zod/holiday/holidaySchema";
import { ZodError } from "zod";
import { APIResponse } from "../../../apis/api-config";
import { BasePagination } from "../../../components/Paginations/BasePagination";
import {
  getAllHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday,
} from "../../../apis/adminPortalApis";
import { Badge } from "../../../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../components/ui/tooltip";
import { Skeleton } from "../../../components/ui/skeleton";

export interface Holiday {
  id: string;
  day?: number;
  month?: number;
  vacationDate?: string;
  description: string;
  calendarType?: "SOLAR" | "LUNAR";
}

const RecurringHolidayTab = () => {
  const [allHolidays, setAllHolidays] = useState<Holiday[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentHoliday, setCurrentHoliday] = useState<Partial<Holiday>>({
    day: 1,
    month: 1,
    description: "",
    calendarType: "SOLAR",
  });
  const [selectedHolidayId, setSelectedHolidayId] = useState<string | null>(
    null
  );
  const [isEdit, setIsEdit] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const fetchHolidays = async () => {
    setIsLoading(true);
    try {
      const response: APIResponse = await getAllHolidays();

      // Extract recurring holidays from the new API response format
      const recurringHolidays = response.result?.recurring || [];

      setAllHolidays(recurringHolidays);
    } catch {
      showWarningToast("Failed to fetch holidays");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  // Filter holidays based on search term
  const filteredHolidays = useMemo(() => {
    if (!searchTerm) return allHolidays;

    return allHolidays.filter(
      (holiday) =>
        holiday.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (holiday.day && holiday.day.toString().includes(searchTerm)) ||
        (holiday.month && holiday.month.toString().includes(searchTerm))
    );
  }, [allHolidays, searchTerm]);

  // Calculate pagination values
  const totalPages = useMemo(
    () => Math.ceil(filteredHolidays.length / pageSize),
    [filteredHolidays, pageSize]
  );

  // Get current page data
  const currentHolidays = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredHolidays.slice(startIndex, startIndex + pageSize);
  }, [filteredHolidays, currentPage, pageSize]);

  // Handle next page
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Handle previous page
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Handle specific page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleOpenAddDialog = () => {
    setCurrentHoliday({
      day: 1,
      month: 1,
      description: "",
      calendarType: "SOLAR",
    });
    setIsEdit(false);
    setIsDialogOpen(true);
  };

  const handleOpenEditDialog = (holiday: Holiday) => {
    setCurrentHoliday(holiday);
    setIsEdit(true);
    setIsDialogOpen(true);
  };

  const handleOpenDeleteDialog = (id: string) => {
    setSelectedHolidayId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setCurrentHoliday({
      ...currentHoliday,
      [name]: name === "day" || name === "month" ? parseInt(value) : value,
    });
  };

  const handleSelectChange = (value: string) => {
    setCurrentHoliday({
      ...currentHoliday,
      calendarType: value as "SOLAR" | "LUNAR",
    });
  };

  const refreshAfterOperation = () => {
    fetchHolidays();
    setCurrentPage(1);
  };

  const handleSubmit = async () => {
    try {
      // Validate form input first
      const validatedForm = holidayFormSchema.parse({
        day: currentHoliday.day?.toString() || "",
        month: currentHoliday.month?.toString() || "",
        description: currentHoliday.description || "",
        calendarType: currentHoliday.calendarType,
      });

      // Convert to proper types for API
      const holidayData = {
        day: Number(validatedForm.day),
        month: Number(validatedForm.month),
        description: validatedForm.description,
        calendarType: validatedForm.calendarType,
      };

      // Final validation with the API schema
      createHolidaySchema.parse(holidayData);

      setIsLoading(true);
      try {
        if (isEdit && currentHoliday.id) {
          await updateHoliday(currentHoliday.id, holidayData);
          showInfoToast("Recurring holiday updated successfully");
        } else {
          await createHoliday(holidayData);
          showInfoToast("Recurring holiday created successfully");
        }
        setIsDialogOpen(false);
        refreshAfterOperation();
      } catch {
        showWarningToast(
          isEdit ? "Failed to update holiday" : "Failed to create holiday"
        );
      } finally {
        setIsLoading(false);
      }
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMsg = error.errors[0]?.message || "Validation failed";
        showWarningToast(errorMsg);
      } else {
        showWarningToast("An unexpected error occurred");
      }
    }
  };

  const handleDelete = async () => {
    if (!selectedHolidayId) return;

    setIsLoading(true);
    try {
      await deleteHoliday(selectedHolidayId);
      showInfoToast("Holiday deleted successfully");
      setIsDeleteDialogOpen(false);
      refreshAfterOperation();
    } catch {
      showWarningToast("Failed to delete holiday");
    } finally {
      setIsLoading(false);
    }
  };

  // Format date as dd/MM
  const formatDate = (day?: number, month?: number): string => {
    const safeDay = day || 1;
    const safeMonth = month || 1;
    return `${safeDay.toString().padStart(2, "0")}/${safeMonth
      .toString()
      .padStart(2, "0")}`;
  };

  // Get calendar type badge styling
  const getCalendarTypeStyles = (calendarType: string): string => {
    switch (calendarType) {
      case "SOLAR":
        return "bg-blue-50 text-blue-600 border-blue-200";
      case "LUNAR":
        return "bg-amber-50 text-amber-600 border-amber-200";
      default:
        return "bg-gray-50 text-gray-600 border-gray-200";
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search holidays..."
            className="pl-9 w-full bg-gray-50 border-gray-200 focus:bg-white transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            className="bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
            onClick={() => {
              setSearchTerm("");
              fetchHolidays();
            }}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={handleOpenAddDialog}
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600"
          >
            <Plus size={16} />
            Add Recurring Holiday
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow className="hover:bg-gray-50/80">
              <TableHead className="text-gray-700 font-semibold w-16">
                No.
              </TableHead>
              <TableHead className="text-gray-700 font-semibold">
                Description
              </TableHead>
              <TableHead className="text-gray-700 font-semibold">
                Date (DD/MM)
              </TableHead>
              <TableHead className="text-gray-700 font-semibold">
                Calendar Type
              </TableHead>
              <TableHead className="text-gray-700 font-semibold text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5)
                .fill(0)
                .map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton className="h-6 w-8" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-full max-w-[300px]" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-24" />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Skeleton className="h-9 w-20" />
                        <Skeleton className="h-9 w-20" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
            ) : currentHolidays.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <CalendarClock className="h-10 w-10 text-gray-300" />
                    <p className="text-gray-500 font-medium">
                      No recurring holidays found
                    </p>
                    {searchTerm && (
                      <p className="text-gray-400 text-sm">
                        Try adjusting your search or add a new holiday
                      </p>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              currentHolidays.map((holiday, index) => (
                <TableRow
                  key={holiday.id}
                  className="hover:bg-blue-50/30 transition-colors"
                >
                  <TableCell className="font-medium text-gray-700">
                    {(currentPage - 1) * pageSize + index + 1}
                  </TableCell>
                  <TableCell className="text-gray-600 max-w-[300px]">
                    {holiday.description}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="bg-blue-50 text-blue-600 border-blue-200 font-medium"
                    >
                      {formatDate(holiday.day, holiday.month)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={getCalendarTypeStyles(
                        holiday.calendarType || ""
                      )}
                    >
                      {holiday.calendarType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenEditDialog(holiday)}
                              className="flex items-center gap-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={14} />
                              <span className="hidden sm:inline">Edit</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Edit Holiday</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>

                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenDeleteDialog(holiday.id)}
                              className="flex items-center gap-1 border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={14} />
                              <span className="hidden sm:inline">Delete</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Delete Holiday</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination section */}
        {!isLoading && filteredHolidays.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg">
                Showing{" "}
                <span className="font-medium text-gray-700">
                  {filteredHolidays.length > 0
                    ? (currentPage - 1) * pageSize + 1
                    : 0}
                </span>{" "}
                to{" "}
                <span className="font-medium text-gray-700">
                  {Math.min(currentPage * pageSize, filteredHolidays.length)}
                </span>{" "}
                of{" "}
                <span className="font-medium text-gray-700">
                  {filteredHolidays.length}
                </span>{" "}
                holidays
              </div>
              <BasePagination
                currentPage={currentPage}
                totalPages={totalPages}
                onNextPage={handleNextPage}
                onPreviousPage={handlePreviousPage}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Holiday Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {isEdit ? "Edit Recurring Holiday" : "Add New Recurring Holiday"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="day" className="text-gray-700">
                  Day
                </Label>
                <Input
                  id="day"
                  name="day"
                  type="number"
                  min="1"
                  max="31"
                  value={currentHoliday.day || ""}
                  onChange={handleInputChange}
                  className="border-gray-200 focus:border-blue-500"
                />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="month" className="text-gray-700">
                  Month
                </Label>
                <Input
                  id="month"
                  name="month"
                  type="number"
                  min="1"
                  max="12"
                  value={currentHoliday.month || ""}
                  onChange={handleInputChange}
                  className="border-gray-200 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="description" className="text-gray-700">
                Description
              </Label>
              <Textarea
                id="description"
                name="description"
                value={currentHoliday.description || ""}
                onChange={handleInputChange}
                className="border-gray-200 focus:border-blue-500 min-h-[100px]"
              />
            </div>
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="calendarType" className="text-gray-700">
                Calendar Type
              </Label>
              <Select
                value={currentHoliday.calendarType}
                onValueChange={handleSelectChange}
              >
                <SelectTrigger className="border-gray-200 focus:border-blue-500">
                  <SelectValue placeholder="Select calendar type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SOLAR">SOLAR</SelectItem>
                  <SelectItem value="LUNAR">LUNAR</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="border-gray-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isLoading}
              className="bg-blue-500 hover:bg-blue-600"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">
              Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Are you sure you want to delete this holiday? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              className="border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-gray-800"
              disabled={isLoading}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={handleDelete}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </div>
              ) : (
                "Delete Holiday"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default RecurringHolidayTab;
