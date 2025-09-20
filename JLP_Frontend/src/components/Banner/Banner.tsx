
import { CheckCircle, Award, BookOpen, Target } from "lucide-react"
import { Button } from "../ui/button"
import banner3 from "../../assets/banner3.png"

export default function TokoroPlusBanner() {
  return (
    <div className="w-full max-w-7xl mx-auto rounded-xl overflow-hidden">
      <div className="bg-gradient-to-r from-red-500 via-pink-500 to-blue-600 flex flex-col md:flex-row items-center">
        {/* Left Section */}
        <div className="p-8 md:p-10 lg:p-12 space-y-6 md:w-1/2 lg:w-2/5">
          <div className="bg-white text-red-500 font-bold py-1 px-3 rounded-lg inline-flex items-center text-lg">
            <span>Tokoro</span>
            <span className="text-pink-600 ml-1">Plus+</span>
          </div>

          <h2 className="text-white text-3xl md:text-4xl font-bold leading-tight">
            Start learning with AI learning tools!
          </h2>

          <Button className="bg-black hover:bg-gray-100 text-black rounded-full px-6 py-6 h-auto font-medium text-lg">
            Start 30-Day Free Trial
          </Button>
        </div>

        {/* Center Divider (visible on md screens and up) */}
        <div className="hidden md:block h-60 w-px bg-white/30 mx-4"></div>

        {/* Right Section */}
        <div className="flex flex-col md:flex-row md:w-1/2 lg:w-3/5">
          {/* Features List */}
          <div className="p-8 md:p-10 space-y-5 text-white">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-6 w-6 text-white shrink-0 mt-0.5" />
              <p className="text-lg">Effortlessly review your lessons with organized recaps</p>
            </div>

            <div className="flex items-start gap-3">
              <Target className="h-6 w-6 text-white shrink-0 mt-0.5" />
              <p className="text-lg">Track your progress with AI Progress</p>
            </div>

            <div className="flex items-start gap-3">
              <BookOpen className="h-6 w-6 text-white shrink-0 mt-0.5" />
              <p className="text-lg">Improve faster with personalized AI homework</p>
            </div>

            <div className="flex items-start gap-3">
              <Award className="h-6 w-6 text-white shrink-0 mt-0.5" />
              <p className="text-lg">Challenge yourself with diverse AI-generated exercises</p>
            </div>
          </div>

          {/* Image */}
          <div className="self-start md:self-center">
            <img
              src={banner3}
              alt="Happy student waving"
              width={400}
              height={500}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

