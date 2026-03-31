import { PersonDTO } from './person.dto';

export interface CustomerDTO {
    id: Number,
    state: boolean,
    person: PersonDTO,
}