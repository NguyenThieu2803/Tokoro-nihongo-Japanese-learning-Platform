package com.jlp_backend.listener;

import com.jlp_backend.entity.Notification;
import com.jlp_backend.entity.Room;
import com.jlp_backend.entity.User;
import com.jlp_backend.entity.forum.ForumPost;
import com.jlp_backend.enums.NotificationType;
import com.jlp_backend.event.*;
import com.jlp_backend.service.interfaces.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@RequiredArgsConstructor
@Component
public class NotificationEventListener {

     final NotificationService notificationService;

    @EventListener
    public void handleExamAssignedEvent(ExamAssignedEvent event) {
        User user = event.getUser();
        String examTitle = event.getExam().getTitle(); // Assuming Exam has a title field
        String notificationContent = "You have been assigned a new exam: " + examTitle  +" from Teacher " +event.getExam().getTeacher().getUser().getLastName()+" "+event.getExam().getTeacher().getUser().getFirstName() ;
        notificationService.createNotification(user, notificationContent,"New exam assign",NotificationType.EXAM_ASSIGNED);
    }

    @EventListener
    public void handleCommentCreatedEvent(CommentCreatedEvent event) {
        User recipient = event.getRecipient();
        User author = event.getAuthor();
        ForumPost post = event.getForumPost();
        String notificationContent = author.getLastName()+" "+author.getFirstName() + " commented: " + event.getCommentContent() +" in post "+event.getForumPost().getTitle();
        notificationService.createNotification(recipient, notificationContent,post.getTitle(),NotificationType.FORUM_REPLY);
    }

    @EventListener
    public void handleCourseEnrollment(CourseEnrollmentEvent event) {
        // Create notification for teacher
        Notification notification = Notification.builder()
                .user(event.getTeacher())
                .title("New Course Enrollment")
                .content("Learner " + event.getLearner().getFullName() +
                        " has enrolled in your course: " + event.getCourse().getTitle())
                .isRead(false)
                .type(NotificationType.COURSE_ENROLLMENT)
                .build();
        notificationService.saveNotification(notification);
    }
    @EventListener
    public void handleExamGradedEvent(ExamGradedEvent event) {
        Notification notification = Notification.builder()
                .user(event.getLearner())
                .title("Exam Results Available")
                .content("Your exam " + event.getExam().getTitle() + " has been graded. Your score: " + event.getScore())
                .isRead(false)
                .type(NotificationType.EXAM_GRADED)
                .build();

        notificationService.saveNotification(notification);
    }

    @EventListener
    public void handleResourceUploadedEvent(ResourceUploadedEvent event) {
        // This would require finding all learners in the room
        // For simplicity, you might need to modify this based on your application's structure
        Room room = event.getRoom();
        // Assuming room has a method to get learners or related users
        User learner = room.getLearner().getUser();
        String content = "Teacher " + event.getTeacher().getFullName() +
                " uploaded a new resource: " + event.getResourceName();
        notificationService.createNotification(learner,content,"New Learning Material",NotificationType.RESOURCE_UPLOADED);
        }

    @EventListener
    public void handleScheduleReminderEvent(ScheduleReminderEvent event) {
        String content = "Reminder: Your class for " + event.getCourse().getTitle() +
                " is scheduled at " + event.getSchedule().getStartTime();

        notificationService.createNotification(
                event.getUser(),
                content,
                "Class Reminder",
                NotificationType.SCHEDULE_REMINDER
        );
    }

    @EventListener
    public void handleCourseCompletionEvent(CourseCompletionEvent event) {
        // Notification for learner
        Notification learnerNotification = Notification.builder()
                .user(event.getLearner())
                .title("Course Completed")
                .content("Congratulations! You have completed the course: " + event.getCourse().getTitle())
                .isRead(false)
                .type(NotificationType.COURSE_COMPLETED)
                .build();

        notificationService.saveNotification(learnerNotification);

        // Notification for teacher
        Notification teacherNotification = Notification.builder()
                .user(event.getTeacher())
                .title("Student Completed Course")
                .content("Student " + event.getLearner().getFullName() +
                        " has completed your course: " + event.getCourse().getTitle())
                .isRead(false)
                .type(NotificationType.COURSE_COMPLETED)
                .build();

        notificationService.saveNotification(teacherNotification);
    }
    @EventListener
    public void handleReplyCreatedEvent(ReplyCreatedEvent event) {
        User recipient = event.getRecipient();
        User author = event.getAuthor();
        ForumPost post = event.getForumPost();
        String notificationContent = author.getLastName() + " " + author.getFirstName() +
                " replied to your comment in post: " + post.getTitle();

        notificationService.createNotification(
                recipient,
                notificationContent,
                "New Reply",
                NotificationType.FORUM_REPLY
        );
    }
    @EventListener
    public void handleReactionCreatedEvent(ReactionCreatedEvent event) {
        // Only create notification if reactor and post author are different users
        if (!event.getReactor().getUserId().equals(event.getPostAuthor().getUserId())) {
            String notificationContent = event.getReactor().getLastName() + " " +
                    event.getReactor().getFirstName() + " liked your post: " +
                    event.getForumPost().getTitle();

            notificationService.createNotification(
                    event.getPostAuthor(),
                    notificationContent,
                    "New Like",
                    NotificationType.POST_LIKE
            );
        }
    }
    }


