import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1793058802587 implements MigrationInterface {
    name = 'Migration1793058802587'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`client\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(50) NOT NULL, \`user_name\` varchar(50) NOT NULL, \`password\` varchar(255) NOT NULL, \`is_verify\` tinyint NOT NULL DEFAULT 0, UNIQUE INDEX \`IDX_6436cc6b79593760b9ef921ef1\` (\`email\`), UNIQUE INDEX \`IDX_1b6445a965a2a2b68c87479b46\` (\`user_name\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_1b6445a965a2a2b68c87479b46\` ON \`client\``);
        await queryRunner.query(`DROP INDEX \`IDX_6436cc6b79593760b9ef921ef1\` ON \`client\``);
        await queryRunner.query(`DROP TABLE \`client\``);
    }

}
