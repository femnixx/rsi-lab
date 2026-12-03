-- 002_materials.sql                                    -- [NEW]
CREATE TABLE WorkshopMaterial (
  id         SERIAL PRIMARY KEY,
  workshopId INT NOT NULL REFERENCES Workshop(id) ON DELETE CASCADE,
  title      VARCHAR(150) NOT NULL,
  fileName   VARCHAR(150) NOT NULL,
  filePath   VARCHAR(255) NOT NULL,
  fileType   VARCHAR(50)  NULL,
  uploadedBy INT NULL REFERENCES Admin(id) ON DELETE SET NULL,
  uploadedAt TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_material_workshop ON WorkshopMaterial (workshopId);
