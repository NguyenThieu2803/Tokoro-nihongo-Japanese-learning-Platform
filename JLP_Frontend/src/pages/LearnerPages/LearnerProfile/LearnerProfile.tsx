
import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/Card"
// import {  Progress} from "../../components/ui/progress"
import { Play, User, Clock, ChevronRight } from "lucide-react"

export default function LearnerProfile() {
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <Card className="bg-red-500 border-none text-white">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Personalized information</h2>
              <p className="text-red-100 mt-1">Track your learning progress and course history</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="bg-white">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Play className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-600">2/8 Watched</div>
                  <div className="font-medium">Product Design</div>
                </div>
                <Button variant="ghost" size="icon" className="shrink-0">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              {/* <Progress value={25} className="h-1" /> */}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Continue Watching */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Continue Watching</h3>
          <Button variant="ghost" className="text-sm text-gray-600">
            See All
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-video bg-gray-100 relative group">
                <img
                  src="https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg?height=200&width=400"
                  alt="Course thumbnail"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play className="w-12 h-12 text-white" />
                </div>
              </div>
              <CardContent className="pt-4">
                <div className="text-sm font-medium mb-2">FRONTEND</div>
                <h4 className="font-semibold mb-3 line-clamp-2">
                  Beginner's Guide To Becoming A Professional Frontend Developer
                </h4>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span>Prashant Kumar Singh</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Your Mentor */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Your Mentor</CardTitle>
            <Button variant="ghost" className="text-sm text-gray-600">
              See All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="grid grid-cols-4 py-4 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-medium">Prashant Kumar Singh</div>
                    <div className="text-sm text-gray-600 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      25/2/2023
                    </div>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-600">
                    FRONTEND
                  </span>
                </div>
                <div className="flex items-center">Understanding Concept Of React</div>
                <div className="flex items-center justify-end">
                  <Button variant="outline" size="sm">
                    Show Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

