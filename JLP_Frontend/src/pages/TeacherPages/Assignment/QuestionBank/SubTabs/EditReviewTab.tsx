// EditReviewTab.tsx - Tab for editing and reviewing questions
import React from 'react';
import QuestionBuilder from '../QuestionBuilder/QuestionBuilder';

interface EditReviewTabProps {
    onSave?: () => void; // Đã thay đổi từ bắt buộc thành tùy chọn
    // In the future, you might want to receive data here, e.g.,:
    // excelData?: any;
}

const EditReviewTab: React.FC<EditReviewTabProps> = ({ onSave /*, excelData - if you plan to receive data */ }) => {
    // This component wraps the ExamBuilder and handles any additional functionality
    // like callbacks or event handling specific to this context

    const handleSaveQuestions = () => {
        // Call the ExamBuilder's save functionality
        // Then notify the parent component
        if (onSave) {
            onSave();
        }
    };

    return (
        <div className="bg-white rounded-lg p-6 border border-gray-200">
            <QuestionBuilder onSave={handleSaveQuestions} /* pass excelData to ExamBuilder in the future: excelData={excelData} */ />
        </div>
    );
};

export default EditReviewTab;