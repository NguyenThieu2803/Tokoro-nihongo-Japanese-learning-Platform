package com.jlp_backend.service;

import com.jlp_backend.entity.forum.ForumPost;
import com.jlp_backend.entity.forum.Category;
import com.jlp_backend.entity.User;
import com.jlp_backend.repository.ForumPostRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class ForumPostInitializerService {

    @Autowired
    private ForumPostRepository forumPostRepository;

    private boolean initialized = false;

    @Transactional
    public void createPostDemo(String userId) {
        if (initialized) {
            System.out.println("Bài đăng demo đã được khởi tạo, bỏ qua...");
            return;
        }

        System.out.println("Đang tạo bài đăng demo...");

        List<ForumPostData> postDataList = Arrays.asList(
                new ForumPostData("Học tiếng Nhật qua Anime: Mẹo và Kinh Nghiệm",
                        "Anime không chỉ là một hình thức giải trí mà còn là công cụ tuyệt vời để học tiếng Nhật! Trong bài viết này, tôi sẽ chia sẻ cách tôi cải thiện kỹ năng nghe và từ vựng tiếng Nhật thông qua việc xem anime như \"Your Name\" và \"Attack on Titan\". Một mẹo nhỏ là hãy xem với phụ đề tiếng Nhật trước, sau đó thử xem không phụ đề để kiểm tra khả năng của bạn. Bạn đã thử cách nào để học tiếng Nhật qua anime chưa?",
                        LocalDateTime.parse("2025-04-14T10:30:00"), "https://s3-iconicjob-vn.imgix.net/prod/system/blog_articles/857-thumbnail-image-622eafeb8f79a.jpg?w=1650", 0, 0, 1L, userId),
                new ForumPostData("Văn hóa uống trà Nhật Bản: Lễ Trà Đạo",
                        "Lễ Trà Đạo (Chanoyu) là một nghệ thuật truyền thống của Nhật Bản, thể hiện sự hài hòa, tôn kính và thanh tịnh. Trong bài viết này, tôi sẽ giới thiệu các bước cơ bản của một buổi lễ trà và ý nghĩa sâu sắc đằng sau từng hành động. Bạn có biết rằng một buổi lễ trà có thể kéo dài đến 4 giờ không?",
                        LocalDateTime.parse("2025-04-14T11:00:00"), "https://www.tita.art/wp-content/uploads/2023/04/nguyen-tac-tra-dao.jpg", 0, 0, 2L, userId),
                new ForumPostData("Khám phá Kyoto: Thành phố của lịch sử và truyền thống",
                        "Kyoto từng là thủ đô của Nhật Bản trong hơn 1.000 năm. Nơi đây nổi tiếng với những ngôi chùa cổ kính như Kinkaku-ji (Chùa Vàng) và Fushimi Inari với hàng ngàn cổng Torii đỏ. Nếu bạn có dịp đến Kyoto, đừng quên thử mặc kimono và tham gia một buổi lễ trà đạo nhé!",
                        LocalDateTime.parse("2025-04-14T11:30:00"), "https://images.unsplash.com/photo-1509023464722-18d996393ca8", 0, 0, 3L, userId),
                new ForumPostData("Ẩm thực Nhật Bản: Sushi và hơn thế nữa",
                        "Sushi là món ăn nổi tiếng nhất của Nhật Bản, nhưng bạn đã thử các món khác như ramen, tempura hay okonomiyaki chưa? Trong bài viết này, tôi sẽ giới thiệu những món ăn truyền thống và địa điểm ăn uống nổi tiếng ở Tokyo!",
                        LocalDateTime.parse("2025-04-14T12:00:00"), "https://goldensmiletravel.com/uploads/images/2023/06/20/image3-1687244531.jpg", 0, 0, 4L, userId),
                new ForumPostData("Top 5 bộ phim Anime cảm động nhất",
                        "Anime không chỉ có những pha hành động kịch tính mà còn có những câu chuyện cảm động lấy đi nước mắt của người xem. Tôi xin giới thiệu 5 bộ phim như \"A Silent Voice\", \"Grave of the Fireflies\", và \"Your Name\". Bạn đã xem bộ nào trong số này chưa?",
                        LocalDateTime.parse("2025-04-14T12:30:00"), "https://images.unsplash.com/photo-1622973536968-3ead9e780960", 0, 0, 1L, userId),
                new ForumPostData("Lễ hội hoa anh đào Hanami ở Nhật Bản",
                        "Hanami là lễ hội ngắm hoa anh đào nổi tiếng ở Nhật Bản, thường diễn ra vào mùa xuân. Người Nhật thường tụ tập dưới những cây anh đào để ăn uống, trò chuyện và tận hưởng vẻ đẹp của hoa. Bạn đã từng tham gia Hanami chưa?",
                        LocalDateTime.parse("2025-04-14T13:00:00"), "https://eurotravel.com.vn/wp-content/uploads/2023/03/le-hoi-hoa-anh-dao-net-dac-trung-cua-van-hoa-nhat-ban.jpg", 0, 0, 5L, userId),
                new ForumPostData("Học Kanji: Làm thế nào để nhớ lâu?",
                        "Kanji là một trong những phần khó nhất khi học tiếng Nhật. Tôi sẽ chia sẻ một số phương pháp như dùng hình ảnh liên tưởng, viết đi viết lại, và sử dụng ứng dụng như Anki để ghi nhớ Kanji hiệu quả hơn. Bạn có mẹo nào để học Kanji không?",
                        LocalDateTime.parse("2025-04-14T13:30:00"), "https://jvgroup.com.vn/wp-content/uploads/2025/01/Phuong-phap-hoc-kanji-nhanh-va-hieu-qua-p4.jpg", 0, 0, 2L, userId),
                new ForumPostData("Núi Phú Sĩ: Biểu tượng của Nhật Bản",
                        "Núi Phú Sĩ không chỉ là ngọn núi cao nhất Nhật Bản mà còn là biểu tượng văn hóa quan trọng. Mỗi năm, hàng ngàn người leo núi Phú Sĩ vào mùa hè. Bạn có muốn thử leo núi Phú Sĩ một lần không?",
                        LocalDateTime.parse("2025-04-14T14:00:00"), "https://img.tripi.vn/cdn-cgi/image/width=700,height=700/https://gcs.tripi.vn/public-tripi/tripi-feed/img/482755fEh/anh-mo-ta.png", 0, 0, 1L, userId),
                new ForumPostData("Kimono: Trang phục truyền thống của Nhật Bản",
                        "Kimono là trang phục truyền thống của Nhật Bản, thường được mặc trong các dịp đặc biệt như lễ hội hay đám cưới. Trong bài viết này, tôi sẽ giới thiệu lịch sử của kimono và cách mặc nó đúng cách.",
                        LocalDateTime.parse("2025-04-14T14:30:00"), "https://ussinavietnam.vn/wp-content/uploads/2024/10/Shiromaku-Kimono.jpg", 0, 0, 4L, userId),
                new ForumPostData("Sumo: Môn thể thao truyền thống Nhật Bản",
                        "Sumo là môn thể thao truyền thống lâu đời ở Nhật Bản, với các quy tắc và nghi lễ độc đáo. Bạn có biết các đô vật sumo thường sống trong các \"heya\" (lò sumo) và tuân theo chế độ sinh hoạt rất nghiêm ngặt không?",
                        LocalDateTime.parse("2025-04-14T15:00:00"), "https://images.unsplash.com/photo-1605649487212-47bdab064df7", 0, 0, 3L, userId),
                new ForumPostData("Onsen: Tắm suối nước nóng kiểu Nhật",
                        "Onsen là một phần quan trọng trong văn hóa Nhật Bản. Bài viết này sẽ hướng dẫn bạn cách tắm onsen đúng cách, các quy tắc cần nhớ và một số địa điểm onsen nổi tiếng ở Hakone và Beppu.",
                        LocalDateTime.parse("2025-04-14T15:30:00"), "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9", 0, 0, 2L, userId),
                new ForumPostData("Công nghệ Nhật Bản: Từ robot đến tàu siêu tốc",
                        "Nhật Bản là quốc gia đi đầu trong lĩnh vực công nghệ. Từ những robot tiên tiến đến hệ thống tàu Shinkansen siêu tốc, bài viết này sẽ khám phá những thành tựu công nghệ đáng kinh ngạc của Nhật Bản.",
                        LocalDateTime.parse("2025-04-14T16:00:00"), "https://ocd.vn/wp-content/uploads/2024/09/Ung-dung-cong-nghe-dem-tu-Maglev-836x480.jpg", 0, 0, 3L, userId),
                new ForumPostData("Lễ hội Obon: Tưởng nhớ tổ tiên",
                        "Obon là lễ hội quan trọng ở Nhật Bản để tưởng nhớ tổ tiên. Vào dịp này, người ta thường trở về quê và tham gia các điệu múa Bon Odori. Bài viết sẽ giới thiệu về nguồn gốc và các hoạt động trong lễ hội Obon.",
                        LocalDateTime.parse("2025-04-14T16:30:00"), "https://nld.mediacdn.vn/2019/7/4/11-chot3-1562247935320236667673.jpg", 0, 0, 5L, userId),
                new ForumPostData("Những cửa hàng tiện lợi độc đáo ở Nhật Bản",
                        "Cửa hàng tiện lợi (konbini) ở Nhật Bản không chỉ bán đồ ăn mà còn cung cấp nhiều dịch vụ như thanh toán hóa đơn, gửi nhận bưu phẩm. Bài viết sẽ khám phá sự tiện lợi của các chuỗi cửa hàng như 7-Eleven, FamilyMart và Lawson.",
                        LocalDateTime.parse("2025-04-14T17:00:00"), "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da", 0, 0, 4L, userId),
                new ForumPostData("Nghệ thuật gấp giấy Origami",
                        "Origami là nghệ thuật gấp giấy truyền thống của Nhật Bản. Bài viết này sẽ hướng dẫn bạn cách gấp một số hình đơn giản như hạc giấy và ý nghĩa của nghệ thuật origami trong văn hóa Nhật Bản.",
                        LocalDateTime.parse("2025-04-14T17:30:00"), "https://hoctiengnhat.com/uploads/nghe-thuat-gap-giay-origami-nhat-ban-co-gi-thu-vi-3.jpg", 0, 199, 2L, userId),
                new ForumPostData("Điểm du lịch độc đáo ở Tokyo",
                        "Tokyo là thành phố hiện đại nhưng vẫn giữ được nét truyền thống. Bài viết sẽ giới thiệu những điểm đến độc đáo như khu phố điện tử Akihabara, chợ cá Tsukiji và ngã tư đông nhất thế giới Shibuya Crossing.",
                        LocalDateTime.parse("2025-04-14T18:00:00"), "https://images.unsplash.com/photo-1492571350019-22de08371fd3", 0, 1, 3L, userId),
                new ForumPostData("Manga và văn hóa đọc ở Nhật Bản",
                        "Manga là một phần không thể thiếu trong văn hóa Nhật Bản. Bài viết này sẽ khám phá lịch sử phát triển của manga và thói quen đọc sách độc đáo của người Nhật trên tàu điện ngầm.",
                        LocalDateTime.parse("2025-04-14T18:30:00"), "https://images.unsplash.com/photo-1589998059171-988d887df646", 0, 20, 1L, userId),
                new ForumPostData("Những điều cần biết khi đi tàu điện ở Nhật",
                        "Hệ thống tàu điện ở Nhật Bản nổi tiếng vì đúng giờ và phức tạp. Bài viết sẽ hướng dẫn cách sử dụng tàu điện hiệu quả, các loại vé và những quy tắc ứng xử khi đi tàu ở Nhật.",
                        LocalDateTime.parse("2025-04-14T19:00:00"), "https://images.unsplash.com/photo-1521747116042-5a810fda9664", 0, 564, 3L, userId),
                new ForumPostData("Lễ hội Tanabata - Ngày hội của những điều ước",
                        "Tanabata là lễ hội dựa trên truyền thuyết về chàng Orihime và chàng Hikoboshi. Vào ngày này, người ta thường viết điều ước lên những mảnh giấy màu và treo lên cành tre. Bài viết sẽ giới thiệu về nguồn gốc và cách người Nhật tổ chức lễ hội này.",
                        LocalDateTime.parse("2025-04-14T19:30:00"), "https://images.unsplash.com/photo-1519817650390-64a93db51149", 0, 20, 5L, userId),
                new ForumPostData("Những quy tắc ứng xử cần biết khi đến Nhật",
                        "Nhật Bản có nhiều quy tắc ứng xử độc đáo. Bài viết này sẽ giới thiệu những điều cơ bản như cách cúi chào, quy tắc khi ăn uống, và những điều cần tránh để không bị coi là bất lịch sự khi đến Nhật.",
                        LocalDateTime.parse("2025-04-14T20:00:00"), "https://images.unsplash.com/photo-1523050854058-8df90110c9f1", 0, 10, 2L, userId),
                new ForumPostData("Lễ hội Gion Matsuri ở Kyoto",
                        "Gion Matsuri là một trong những lễ hội lớn nhất.memory ở Nhật Bản, diễn ra vào tháng 7 tại Kyoto. Lễ hội này có các cuộc diễu hành với những chiếc kiệu lớn (yamaboko) và thu hút hàng ngàn du khách.",
                        LocalDateTime.parse("2025-04-14T20:30:00"), "https://transviet.com.vn/Media/Uploads/Web-seo/NB/L%E1%BB%85%20h%E1%BB%99i%20Gion/2--le-hoi-gion.jpg", 0, 0, 2L, userId)
        );

        for (ForumPostData data : postDataList) {
            // Kiểm tra trùng lặp theo tiêu đề để tránh xung đột
            if (forumPostRepository.findByTitle(data.title).isEmpty()) {
                ForumPost post = createPost(data);
                forumPostRepository.save(post);
            } else {
                System.out.println("Bài đăng đã tồn tại: " + data.title);
            }
        }

        initialized = true;
        System.out.println("Hoàn tất tạo bài đăng demo.");
    }

    private ForumPost createPost(ForumPostData data) {
        ForumPost post = new ForumPost();
        post.setTitle(data.title);
        post.setContent(data.content);
        post.setCreatedAt(data.createdAt);
        post.setImageUrl(data.imageUrl);
        post.setCommentCount(data.commentCount);
        post.setReactionCount(data.reactionCount);

        Category category = new Category();
        category.setId(data.categoryId);
        post.setCategory(category);

        User author = new User();
        author.setUserId(data.userId);
        post.setAuthor(author);

        return post;
    }

    private static class ForumPostData {
        String title;
        String content;
        LocalDateTime createdAt;
        String imageUrl;
        int commentCount;
        int reactionCount;
        Long categoryId;
        String userId;

        ForumPostData(String title, String content, LocalDateTime createdAt, String imageUrl,
                      int commentCount, int reactionCount, Long categoryId, String userId) {
            this.title = title;
            this.content = content;
            this.createdAt = createdAt;
            this.imageUrl = imageUrl;
            this.commentCount = commentCount;
            this.reactionCount = reactionCount;
            this.categoryId = categoryId;
            this.userId = userId;
        }
    }
}