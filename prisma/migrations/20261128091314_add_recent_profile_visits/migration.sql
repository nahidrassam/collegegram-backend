-- CreateTable
CREATE TABLE `RecentProfileVisit` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `viewer_id` INTEGER NOT NULL,
    `profile_id` INTEGER NOT NULL,
    `viewed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `RecentProfileVisit_viewer_id_viewed_at_idx`(`viewer_id`, `viewed_at`),
    UNIQUE INDEX `RecentProfileVisit_viewer_id_profile_id_key`(`viewer_id`, `profile_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `RecentProfileVisit` ADD CONSTRAINT `RecentProfileVisit_viewer_id_fkey` FOREIGN KEY (`viewer_id`) REFERENCES `client`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RecentProfileVisit` ADD CONSTRAINT `RecentProfileVisit_profile_id_fkey` FOREIGN KEY (`profile_id`) REFERENCES `client`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
