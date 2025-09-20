import { ThumbsUp, Clock, Award } from "lucide-react"
import { Button } from "../ui/button"
import banner3 from "../../assets/banner3.png"

export default function VietnameseTrialSection() {
  return (
    <div className="w-full max-w-6xl mx-auto mt-10 p-4 bg-white rounded-lg shadow-sm">
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Left side illustration */}
        <div className="w-full md:w-2/5 bg-[#e6f7f7] rounded-lg p-6">
          <div className="relative h-[240px]">
            {/* Main teacher illustration */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
              <img
                src={banner3}
                width={160}
                height={200}
                alt="Vietnamese teacher illustration"
                className="z-10"
              />
            </div>

            {/* Student bubbles */}
            <div className="absolute top-0 left-0 bg-[#c2ebeb] rounded-full w-[80px] h-[80px] flex items-center justify-center">
              <img
                src={banner3}
                width={60}
                height={60}
                alt="Student with glasses"
                className="rounded-full"
              />
            </div>

            <div className="absolute top-10 right-0 bg-[#c2ebeb] rounded-full w-[80px] h-[80px] flex items-center justify-center">
              <img
                src={banner3}
                width={60}
                height={60}
                alt="Student with question mark"
                className="rounded-full"
              />
            </div>

            <div className="absolute bottom-20 right-10 bg-[#c2ebeb] rounded-full w-[80px] h-[80px] flex items-center justify-center">
              <img
                src={banner3}
                width={60}
                height={60}
                alt="Student with bun hairstyle"
                className="rounded-full"
              />
            </div>
          </div>
        </div>

        {/* Right side content */}
        <div className="w-full md:w-3/5 space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold text-[#2d3748]">Vietnamese Trial Lesson</h2>

          <p className="text-[#4a5568]">
            Enjoy lower rates on your first three lessons! Trial Lessons allow you to discover which teacher works best
            with your learning style.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <ThumbsUp className="w-6 h-6 text-[#4a5568]" />
              <span className="text-[#4a5568]">High-quality Vietnamese teachers</span>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-[#4a5568]" />
              <span className="text-[#4a5568]">Classes for as low as $5</span>
            </div>

            <div className="flex items-center gap-3">
              <Award className="w-6 h-6 text-[#4a5568]" />
              <span className="text-[#4a5568]">No risk, all reward</span>
            </div>
          </div>

          <div className="flex justify-end">
            <Button className="bg-[#38b2ac] hover:bg-[#319795] text-white px-6 py-2 rounded-md">
              Book a trial lesson
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

