import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("client")
export class Client extends BaseEntity {
  @PrimaryGeneratedColumn({ type: "int" })
  id: number;

  @Column({ type: "varchar", length: 50, unique: true })
  email: string;

  @Column({ type: "varchar", length: 50, unique: true })
  user_name: string;

  @Column({ type: "varchar", length: 255, select: false })
  password: string;

  @Column({ type: "boolean", default: false })
  is_verify: boolean;
}
