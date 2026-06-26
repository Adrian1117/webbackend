import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum AccionAuditoria {
  LECTURA = 'lectura',
  CREACION = 'creacion',
  ACTUALIZACION = 'actualizacion',
}

@Entity('auditoria_accesos')
export class AuditoriaAcceso {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  usuarioId: string;

  @Column()
  usuarioRole: string;

  @Column()
  pacienteId: string;

  @Column({ nullable: true })
  registroClinicoId: string;

  @Column({ type: 'enum', enum: AccionAuditoria })
  accion: AccionAuditoria;

  @Column({ nullable: true })
  ipOrigen: string;

  // La tabla de auditoria es de solo insercion (append-only).
  // No se exponen endpoints de UPDATE ni DELETE para esta entidad.
  @CreateDateColumn()
  fecha: Date;
}
