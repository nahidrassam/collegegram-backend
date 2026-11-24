CREATE TABLE `StoryLike` (
    `user_id` INTEGER NOT NULL,
    `story_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`user_id`, `story_id`),
    INDEX `StoryLike_story_id_created_at_idx` (`story_id`, `created_at`),
    CONSTRAINT `StoryLike_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `client`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `StoryLike_story_id_fkey` FOREIGN KEY (`story_id`) REFERENCES `Story`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
