import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../components/ui/tabs"
import { Dialog, DialogContent, DialogTitle } from "../../../../components/ui/dialog"
import QuestionEditor from "./QuestionEditor/QuestionEditor"
import ImportQuestionsTab from "./SubTabs/ImportQuestionsTab"
import EditReviewTab from "./SubTabs/EditReviewTab"
import QuestionLibraryTab from "./SubTabs/QuestionLibrary/QuestionLibraryTab"
import { ToastContainer } from "react-toastify"

export interface Answer {
  answerId?: string
  text: string
  correct: boolean
}

export interface Question {
  questionId: string
  content: string
  typeOfQuestion: string
  level: string
  image?: string
  audio?: string
  answerCount?: number
  imageUrl?: string
  audioUrl?: string
  answers: Answer[]
  createdAt?: string
}

export default function QuestionBank() {
  const [isTemplateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [currentTab, setCurrentTab] = useState("import")
  const [refreshTrigger, setRefreshTrigger] = useState(0) // Add shared refresh trigger

  const handleTemplateDownload = () => {
    setTemplateDialogOpen(true)
  }

  const handleFileUpload = () => {
    // Handle file upload logic
    // Then navigate to the edit tab
    setCurrentTab("edit")
  }

  const handleSaveQuestions = () => {
    // Save questions logic and trigger refresh for library tab
    setRefreshTrigger(prev => prev + 1)
    // Then navigate to library tab to show results
    setCurrentTab("library")
  }

  const handleTabChangeToEdit = () => {
    setCurrentTab("edit")
  }

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-4rem)] px-4">
      <ToastContainer />
      <Tabs defaultValue="import" value={currentTab} onValueChange={setCurrentTab} className="w-full flex-1 flex flex-col">
        <div className="sticky top-0 z-10 bg-white pt-4 pb-2">
          <TabsList className="flex w-fit">
            <TabsTrigger value="import">Import Questions</TabsTrigger>
            <TabsTrigger value="edit">Edit & Review</TabsTrigger>
            <TabsTrigger value="library">Question Library</TabsTrigger>
          </TabsList>
        </div>

        {/* Tab content container - takes remaining height */}
        <div className="flex-1 flex flex-col overflow-auto">
          {/* Import Questions Tab */}
          <TabsContent value="import" className="px-0 m-0 flex-1 flex flex-col">
            <ImportQuestionsTab
              onTemplateDownload={handleTemplateDownload}
              onFileUpload={handleFileUpload}
              onTabChange={handleTabChangeToEdit}
            />
          </TabsContent>

          {/* Edit & Review Tab */}
          <TabsContent value="edit" className="px-0 m-0 flex-1 flex flex-col">
            <EditReviewTab onSave={handleSaveQuestions} />
          </TabsContent>

          {/* Question Library Tab */}
          <TabsContent value="library" className="px-0 m-0 flex-1 flex flex-col">
            <QuestionLibraryTab refreshTrigger={refreshTrigger} />
          </TabsContent>
        </div>
      </Tabs>

      {/* Excel Template Dialog */}
      <Dialog open={isTemplateDialogOpen} onOpenChange={setTemplateDialogOpen}>
        <DialogContent>
          <DialogTitle>JLPT Template</DialogTitle>
          <QuestionEditor />
        </DialogContent>
      </Dialog>
    </div>
  )
}

