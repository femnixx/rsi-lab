import { Workshop } from '../models/Workshop.js';
import { Registration } from '../models/Registration.js';
import { WorkshopMaterial } from '../models/WorkshopMaterial.js';
import { MaterialStorage } from '../models/WorkshopMaterial.js';
import { AppError } from '../errors.js';
import { config } from '../config.js';

// PC-SP-15/16 │ UC-SP-05 │ STD-FR-05 │ MAT-FR-01/02
export class MaterialController {
  constructor(p) {
    this.pool = p;
    this.workshop = new Workshop(p);
    this.registration = new Registration(p);
    this.material = new WorkshopMaterial(p);
    this.storage = new MaterialStorage();
  }

  async listMaterials(workshopId, nim) {
    const workshop = await this.workshop.getWorkshop(workshopId);
    if (workshop === null) throw new AppError('WORKSHOP_NOT_FOUND');
    await this.#assertEligible(nim, workshopId);
    return this.material.listByWorkshop(workshopId);
  }

  async downloadMaterial(materialId, nim) {
    const material = await this.material.findById(materialId);
    if (material === null) throw new AppError('MATERIAL_NOT_FOUND');
    await this.#assertEligible(nim, material.workshopId);
    const stream = await this.storage.stream(material.filePath);
    return { stream, fileName: material.fileName };
  }

  async uploadMaterial(workshopId, file, adminId) {
    const workshop = await this.workshop.getWorkshop(workshopId);
    if (workshop === null) throw new AppError('WORKSHOP_NOT_FOUND');
    const maxBytes = (Number(config.maxUploadMb) ?? 20) * 1024 * 1024;
    if (file.size > maxBytes) throw new AppError('VALIDATION_ERROR');
    const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/gif', 'text/plain'];
    if (!allowed.includes(file.mimetype)) throw new AppError('VALIDATION_ERROR');
    return this.material.save({
      workshopId,
      title: file.originalname,
      fileName: file.filename,
      filePath: file.path,
      fileType: file.mimetype,
      uploadedBy: adminId,
    });
  }

  async deleteMaterial(materialId) {
    return this.material.remove(materialId);
  }

  // §17.7 #assertEligible — material access gate
  async #assertEligible(nim, workshopId) {
    const mode = config.materialAccessMode ?? 'registered';
    if (mode !== 'registered') return;
    const registered = await this.registration.checkDuplicate(nim, workshopId);
    if (!registered) throw new AppError('MATERIAL_ACCESS_DENIED');
  }
}
