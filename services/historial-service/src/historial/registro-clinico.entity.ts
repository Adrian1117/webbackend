import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EncryptedColumnTransformer } from '../common/encryption.util';

@Entity('registros_clinicos')
export class RegistroClinico {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  pacienteId: string;

  @Column()
  doctorId: string;

  @Column({ nullable: true })
  citaId: string;

  @Column({ type: 'date' })
  fechaConsulta: string;

  // Campos clinicos sensibles: se cifran automaticamente antes de guardar
  // y se descifran automaticamente al leer, de forma transparente para el resto del codigo.
  @Column({ type: 'text', transformer: EncryptedColumnTransformer })
  diagnostico: string;

  @Column({ type: 'text', transformer: EncryptedColumnTransformer })
  tratamientoRealizado: string;

  @Column({
    type: 'text',
    nullable: true,
    transformer: EncryptedColumnTransformer,
  })
  observaciones: string;

  @Column({
    type: 'text',
    nullable: true,
    transformer: EncryptedColumnTransformer,
  })
  medicamentosPrescritos: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
