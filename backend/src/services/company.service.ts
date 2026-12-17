import { companyRepository } from '../repositories/company.repository';
import { CompanyInput, CompanyUpdateInput } from '../schemas/company.schema';
import { NotFoundError } from '../utils/app-error';

export const companyService = {
  async get() {
    const company = await companyRepository.findFirst();
    if (!company) {
      throw new NotFoundError('Empresa');
    }
    return company;
  },

  async create(input: CompanyInput) {
    const existing = await companyRepository.findFirst();
    if (existing) {
      return companyRepository.update(existing.id, input);
    }
    return companyRepository.create(input);
  },

  async update(id: string, input: CompanyUpdateInput) {
    const company = await companyRepository.findById(id);
    if (!company) {
      throw new NotFoundError('Empresa');
    }
    return companyRepository.update(id, input);
  },

  async remove(id: string) {
    const company = await companyRepository.findById(id);
    if (!company) {
      throw new NotFoundError('Empresa');
    }
    return companyRepository.remove(id);
  }
};
