-- seed.sql — fictional reference data (students, admins, workshops, materials)
-- All data is fictional; real student data must never enter the repo.

-- Students (30)
INSERT INTO Student (nim, fullName, email, studyProgram) VALUES
('245160407141001','Asep Kurniawan','student1@student.example','Informatika'),
('245160407141002','Budi Santoso','245160407141002@student.example','Informatika'),
('245160407141003','Citra Dewi','245160407141003@student.example','Sistem Informasi'),
('245160407141004','Dedi Hidayat','245160407141004@student.example','Sistem Informasi'),
('245160407141005','Eka Putri','245160407141005@student.example','Teknik Komputer'),
('245160407141006','Fajar Hidayat','245160407141006@student.example','Teknik Komputer'),
('245160407141007','Gina Lestari','245160407141007@student.example','Informatika'),
('245160407141008','Hadi Wijaya','245160407141008@student.example','Sistem Informasi'),
('245160407141009','Indah Permata','245160407141009@student.example','Informatika'),
('245160407141010','Joko Susilo','245160407141010@student.example','Teknik Komputer'),
('245160407141011','Kartika Sari','245160407141011@student.example','Sistem Informasi'),
('245160407141012','Luhut Panjaitan','245160407141012@student.example','Informatika'),
('245160407141013','Maya Sari','245160407141013@student.example','Teknik Komputer'),
('245160407141014','Nanda Pratama','245160407141014@student.example','Sistem Informasi'),
('245160407141015','Olivia Renata','245160407141015@student.example','Informatika'),
('245160407141016','Prabowo Subianto','245160407141016@student.example','Teknik Komputer'),
('245160407141017','Queena Nur','245160407141017@student.example','Sistem Informasi'),
('245160407141018','Rina Marlina','245160407141018@student.example','Informatika'),
('245160407141019','Surya Adji','245160407141019@student.example','Teknik Komputer'),
('245160407141020','Tina Fitriani','245160407141020@student.example','Sistem Informasi'),
('245160407141021','Umar Fauzi','245160407141021@student.example','Informatika'),
('245160407141022','Vera Wulandari','245160407141022@student.example','Teknik Komputer'),
('245160407141023','Wawan Setiawan','245160407141023@student.example','Sistem Informasi'),
('245160407141024','Xaviera Zora','245160407141024@student.example','Informatika'),
('245160407141025','Yoga Aris','245160407141025@student.example','Teknik Komputer'),
('245160407141026','Zahra Aulia','245160407141026@student.example','Sistem Informasi'),
('245160407141027','Andi Saputra','245160407141027@student.example','Informatika'),
('245160407141028','Bella Kurnia','245160407141028@student.example','Sistem Informasi'),
('245160407141029','Cahyo Rudi','245160407141029@student.example','Teknik Komputer'),
('245160407141030','Dian Pratiwi','245160407141030@student.example','Sistem Informasi')
ON CONFLICT (nim) DO NOTHING;

-- Admins (2)
INSERT INTO Admin (fullName, email) VALUES
('Bambang Pamungkas','admin1@bcc.example'),
('Dwi Retno','admin2@bcc.example')
ON CONFLICT (email) DO NOTHING;

-- Workshops (one per status)
INSERT INTO Workshop (title, description, startTime, endTime, location, status) VALUES
('Web Programming Fundamentals','Intro to HTML/CSS/JS','2026-12-10T01:00:00Z','2026-12-10T09:00:00Z','Lab A','REGISTRATION_OPEN'),
('Database Design','Relational modeling with PostgreSQL','2026-11-20T01:00:00Z','2026-11-20T09:00:00Z','Lab B','REGISTRATION_CLOSED'),
('Cloud Computing','Containers and orchestration','2026-12-05T01:00:00Z','2026-12-05T09:00:00Z','Lab C','ONGOING'),
('Mobile Development','Cross-platform mobile apps','2026-11-15T01:00:00Z','2026-11-15T09:00:00Z','Lab D','ENDED')
ON CONFLICT (id) DO NOTHING;

-- Workshop materials (2 sample files)
INSERT INTO WorkshopMaterial (workshopId, title, fileName, filePath, fileType, uploadedBy) VALUES
(1,'Lecture Slides Week 1','week1-slides.pdf','uploads/week1-slides.pdf','application/pdf',1),
(1,'Assignment 1 Specification','assignment1.pdf','uploads/assignment1.pdf','application/pdf',1)
ON CONFLICT (id) DO NOTHING;
