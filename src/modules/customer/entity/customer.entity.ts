import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn } from 'typeorm';
import { Person } from './person.entity';

@Entity()
export class Customer {
    @PrimaryGeneratedColumn('identity')
    id: Number;

    @Column()
    state: boolean;

    @Column()
    password: string;

    @OneToOne(() => Person, (person) => person.customer, {
        cascade: true,
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'person_id', referencedColumnName: 'id' })
    person: Person;
}

    
