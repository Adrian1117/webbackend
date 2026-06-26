import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum EstadoCita {
  PROGRAMADA = 'programada',
  CONFIRMADA = 'confirmada',
  CANCELADA = 'cancelada',
  COMPLETADA = 'completada',
  NO_ASISTIO = 'no_asistio',
}

export enum TipoTratamiento {
  CONSULTA_GENERAL = 'consulta_general',
  LIMPIEZA = 'limpieza',
  ORTODONCIA = 'ortodoncia',
  ENDODONCIA = 'endodoncia',
  EXTRACCION = 'extraccion',
  BLANQUEAMIENTO = 'blanqueamiento',
  OTRO = 'otro',
}

@Entity('citas')
export class Cita {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Referencias a otros microservicios (no hay FK real entre BDs distintas)
  @Column()
  pacienteId: string;

  @Column()
  doctorId: string;

  @Column({ nullable: true })
  doctorNombre: string;

  @Column({ type: 'timestamp' })
  fechaHora: Date;

  @Column({ default: 30 })
  duracionMinutos: number;

  @Column({
    type: 'enum',
    enum: TipoTratamiento,
    default: TipoTratamiento.CONSULTA_GENERAL,
  })
  tipoTratamiento: TipoTratamiento;

  @Column({
    type: 'enum',
    enum: EstadoCita,
    default: EstadoCita.PROGRAMADA,
  })
  estado: EstadoCita;

  @Column({ nullable: true, type: 'text' })
  notas: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
