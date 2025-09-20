import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/Card"
import { BookOpen, Clock, CheckCircle } from "lucide-react"

interface ExamStatsProps {
  availableCount: number
  inProgressCount: number
  finishedCount: number
}

export function ExamStats({ availableCount, inProgressCount, finishedCount }: ExamStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Available Exams Card - Blue theme */}
      <Card className="border-l-4 border-l-blue-500 overflow-hidden relative group transition-all duration-300 hover:shadow-md">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-transparent opacity-50"></div>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-blue-700">Available Exams</CardTitle>
          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
            <BookOpen className="h-4 w-4 text-blue-600" />
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="text-3xl font-bold text-blue-700">{availableCount}</div>
          <p className="text-xs text-blue-600">Exams ready to be published</p>
        </CardContent>
      </Card>

      {/* In Progress Card - Amber theme */}
      <Card className="border-l-4 border-l-amber-500 overflow-hidden relative group transition-all duration-300 hover:shadow-md">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-50 to-transparent opacity-50"></div>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-amber-700">In Progress</CardTitle>
          <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="text-3xl font-bold text-amber-700">{inProgressCount}</div>
          <p className="text-xs text-amber-600">Active exams being taken</p>
        </CardContent>
      </Card>

      {/* Completed Card - Green theme */}
      <Card className="border-l-4 border-l-green-500 overflow-hidden relative group transition-all duration-300 hover:shadow-md">
        <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-transparent opacity-50"></div>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-green-700">Completed</CardTitle>
          <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="h-4 w-4 text-green-600" />
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="text-3xl font-bold text-green-700">{finishedCount}</div>
          <p className="text-xs text-green-600">Finished exams with results</p>
        </CardContent>
      </Card>
    </div>
  )
}

