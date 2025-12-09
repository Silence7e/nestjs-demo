import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 用户实体类
 *
 * @Entity 装饰器表示这是一个数据库实体
 * 对应数据库中的 users 表
 */
@Entity('users')
export class User {
  /**
   * 主键 ID
   * @PrimaryGeneratedColumn 自动生成递增的主键
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * 用户名
   * @Column 定义数据库列
   * unique: true 表示唯一约束
   */
  @Column({ unique: true })
  username: string;

  /**
   * 邮箱
   * unique: true 表示唯一约束
   */
  @Column({ unique: true })
  email: string;

  /**
   * 密码（加密后的）
   * select: false 表示查询时默认不返回此字段（安全考虑）
   */
  @Column({ select: false })
  password: string;

  /**
   * 创建时间
   * @CreateDateColumn 自动设置创建时间
   */
  @CreateDateColumn()
  createdAt: Date;

  /**
   * 更新时间
   * @UpdateDateColumn 自动更新修改时间
   */
  @UpdateDateColumn()
  updatedAt: Date;
}
