-- CreateTable
CREATE TABLE `client` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(50) NOT NULL,
    `user_name` VARCHAR(50) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `is_verify` TINYINT NOT NULL DEFAULT 0,
    `otp_code` VARCHAR(6) NOT NULL,

    UNIQUE INDEX `IDX_6436cc6b79593760b9ef921ef1`(`email`),
    UNIQUE INDEX `IDX_1b6445a965a2a2b68c87479b46`(`user_name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `migrations` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `timestamp` BIGINT NOT NULL,
    `name` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

