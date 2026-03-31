import { Entity, Column, PrimaryGeneratedColumn, OneToOne } from 'typeorm';
import { Customer } from './customer.entity';

@Entity()
export class Person {
    @PrimaryGeneratedColumn('identity')
    id: Number;

    @Column()
    name: string;

    @Column()
    gender: string;

    @Column()
    address: string;

    @Column()
    phone: string;

    @Column()
    identification_number: string;

    @OneToOne(() => Customer, (customer) => customer.person)
    customer: Customer;
}




