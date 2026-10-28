-- AlterTable
ALTER TABLE `client` MODIFY `is_verify` BOOLEAN NOT NULL DEFAULT false,
    MODIFY `otp_code` VARCHAR(6) NULL;
