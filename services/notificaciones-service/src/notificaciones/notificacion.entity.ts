import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum CanalNotificacion {
  EMAIL = 'email',
  SMS = 'sms',
}

export enum EstadoNotificacion {
  PENDIENTE = 'pendiente',
  ENVIADA = 'enviada',
  FALLIDA = 'fallida',
}

@Entity('notificaciones')
export class Notificacion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  pacienteId: string;

  @Column()
  citaId: string;

  @Column({ type: 'enum', enum: CanalNotificacion, default: CanalNotificacion.EMAIL })
  canal: CanalNotificacion;

  @Column({ type: 'text' })
  mensaje: string;

  @Column({
    type: 'enum',
    enum: EstadoNotificacion,
    default: EstadoNotificacion.PENDIENTE,
  })
  estado: EstadoNotificacion;

  @CreateDateColumn()
  createdAt: Date;
}
