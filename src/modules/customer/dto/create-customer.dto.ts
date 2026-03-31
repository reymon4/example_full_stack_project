import { CreatePersonDTO } from './create-person.dto';


export class CreateCustomerDTO {
    state: boolean;
    password: string;
    person: CreatePersonDTO;
}