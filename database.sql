-- =============================================
--  SOULMATE MATRIMONY - UPDATED DATABASE
--  Run this file in MySQL to reset & reload
-- =============================================

CREATE DATABASE IF NOT EXISTS soulmate_db;
USE soulmate_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS contact_views;
DROP TABLE IF EXISTS shortlist;
DROP TABLE IF EXISTS interests;
DROP TABLE IF EXISTS profiles;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  gender ENUM('male','female') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  profile_id VARCHAR(20) UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  date_of_birth DATE NOT NULL,
  age INT,
  gender ENUM('male','female') NOT NULL,
  height VARCHAR(10),
  weight VARCHAR(10),
  complexion VARCHAR(30),
  blood_group VARCHAR(5),
  marital_status ENUM('never_married','divorced','widowed') DEFAULT 'never_married',
  mother_tongue VARCHAR(50) DEFAULT 'Tamil',
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100) DEFAULT 'India',
  religion ENUM('Hindu','Christian','Muslim','Other') DEFAULT 'Hindu',
  caste VARCHAR(100),
  sub_caste VARCHAR(100),
  gothram VARCHAR(100),
  star VARCHAR(50),
  raasi VARCHAR(50),
  dosham ENUM('Yes','No','Dont Know') DEFAULT 'No',
  education VARCHAR(200),
  occupation VARCHAR(200),
  company_name VARCHAR(200),
  annual_income VARCHAR(100),
  work_location VARCHAR(100),
  father_name VARCHAR(100),
  father_occupation VARCHAR(100),
  mother_name VARCHAR(100),
  mother_occupation VARCHAR(100),
  siblings VARCHAR(50),
  family_type ENUM('Nuclear','Joint','Extended') DEFAULT 'Nuclear',
  family_status ENUM('Middle Class','Upper Middle Class','Rich','Affluent') DEFAULT 'Middle Class',
  native_place VARCHAR(100),
  about_me TEXT,
  hobbies VARCHAR(255),
  pref_age_min INT DEFAULT 22,
  pref_age_max INT DEFAULT 35,
  pref_height_min VARCHAR(10),
  pref_height_max VARCHAR(10),
  pref_education VARCHAR(200),
  pref_occupation VARCHAR(200),
  pref_location VARCHAR(200),
  pref_caste VARCHAR(200),
  photo VARCHAR(255) DEFAULT 'default.png',
  profile_verified BOOLEAN DEFAULT TRUE,
  is_premium BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE interests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  status ENUM('pending','accepted','rejected') DEFAULT 'pending',
  message TEXT,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE shortlist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  profile_user_id INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_shortlist (user_id, profile_user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE contact_views (
  id INT AUTO_INCREMENT PRIMARY KEY,
  viewer_id INT NOT NULL,
  profile_user_id INT NOT NULL,
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (viewer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- password = "password" for all test accounts
INSERT INTO users (name, email, password, gender) VALUES
('Kavitha Rajan','kavitha@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Meenakshi Pillai','meena@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Priya Lakshmi','priya@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Deepa Suresh','deepa@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Anitha Kumar','anitha@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Divya Raj','divya@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Saranya Mohan','saranya@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Nithya Krishna','nithya@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Pooja Venkat','pooja@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Lavanya Ram','lavanya@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','female'),
('Arjun Suresh','arjun@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Karthik Murugan','karthik@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Surya Raj','surya@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Vignesh Kumar','vignesh@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Arun Prakash','arun@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Sathish Babu','sathish@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Rajesh Mohan','rajesh@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Dinesh Rajan','dinesh@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Muthu Vel','muthu@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male'),
('Selvam Kumar','selvam@soulmate.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','male');

INSERT INTO profiles (user_id,profile_id,full_name,date_of_birth,age,gender,height,weight,complexion,blood_group,marital_status,city,state,country,religion,caste,sub_caste,gothram,star,raasi,dosham,education,occupation,company_name,annual_income,work_location,father_name,father_occupation,mother_name,mother_occupation,siblings,family_type,family_status,native_place,about_me,hobbies,pref_age_min,pref_age_max,pref_education,pref_occupation,pref_location,pref_caste,photo,is_premium) VALUES
(1,'SM-F-001','Kavitha Rajan','1998-05-12',26,'female','5.4','55','Fair','B+','never_married','Chennai','Tamil Nadu','India','Hindu','Brahmin - Iyer','Vadama','Kashyapa','Rohini','Rishabam','No','M.Tech Computer Science','Software Engineer','TCS','8-10 Lakhs','Chennai','Rajan Kumar','Retired IAS Officer','Meenalochani','Homemaker','1 Brother','Nuclear','Upper Middle Class','Thanjavur','I am a simple and family-oriented person who loves classical music and Bharatanatyam. I value traditions and am looking for a kind, educated and understanding life partner who respects family values.','Classical Music, Bharatanatyam, Cooking, Reading Tamil Literature',26,33,'Post Graduate and above','Any Profession','Chennai / Tamil Nadu','Brahmin preferred','kavitha_rajan.jpg',1),
(2,'SM-F-002','Meenakshi Pillai','1999-03-08',25,'female','5.3','50','Very Fair','O+','never_married','Madurai','Tamil Nadu','India','Hindu','Pillai - Vellalar','Saiva Pillai','Agasthiya','Avittam','Kumbam','No','MBA Finance','Chartered Accountant','Deloitte','10-12 Lakhs','Chennai','Pillai Raman','Business','Thilaga','Teacher','1 Sister','Nuclear','Middle Class','Madurai','I am a CA by profession and proud of my Tamil heritage. I enjoy Bharatanatyam and cooking traditional Tamil recipes. Looking for a well-educated and family-oriented groom.','Bharatanatyam, Cooking, Carnatic Music, Travel',24,32,'Graduate and above','Any Profession','Tamil Nadu / Chennai','Pillai / Vellalar','meenakshi_pillai.jpg',0),
(3,'SM-F-003','Priya Lakshmi','1997-08-22',27,'female','5.5','58','Wheatish','A+','never_married','Coimbatore','Tamil Nadu','India','Hindu','Gounder','Kongu Vellala','Bharadwaja','Karthikai','Mesham','No','B.E Electrical Engineering','Assistant Engineer','TNEB','6-8 Lakhs','Coimbatore','Lakshmi Raj','Farmer','Vijayalakshmi','Homemaker','2 Brothers','Joint','Middle Class','Erode','I am a government employee with a stable career. I love gardening, cooking and kolam art. I am looking for a simple, honest and hardworking life partner.','Gardening, Cooking, Kolam Art, Classical Music',26,34,'Graduate and above','Government / Private','Coimbatore / Tamil Nadu','Gounder','priya_lakshmi.jpg',0),
(4,'SM-F-004','Deepa Suresh','2000-01-15',24,'female','5.2','48','Fair','AB+','never_married','Trichy','Tamil Nadu','India','Hindu','Brahmin - Iyengar','Thengalai','Vatsa','Hastham','Kanni','No','B.Pharm','Pharmacist','Apollo Pharmacy','4-6 Lakhs','Trichy','Suresh Rao','Bank Manager','Kamala','Homemaker','1 Brother, 1 Sister','Nuclear','Middle Class','Srirangam','I am a pharmacist working in Chennai. I am jovial, caring and love spending time with family. Looking for a caring and educated life partner from a good family.','Reading, Cooking, Rangoli, Watching Tamil Movies',23,30,'Graduate and above','Any Profession','Trichy / Chennai','Brahmin','deepa_suresh.jpg',0),
(5,'SM-F-005','Anitha Kumar','1996-11-30',28,'female','5.6','62','Wheatish','B-','never_married','Chennai','Tamil Nadu','India','Christian','Christian - CSI','','','','','No','M.Sc Biotechnology','Research Scientist','IIT Madras','10-14 Lakhs','Chennai','Kumar Samuel','Pastor','Grace Mary','Teacher','No Siblings','Nuclear','Middle Class','Nagercoil','I am a research scientist passionate about science and social service. I love reading, travel and cooking. Looking for an educated, God-fearing and family-oriented partner.','Reading, Travel, Social Service, Cooking',27,35,'Post Graduate','Any Profession','Chennai / India','Christian preferred','anitha_kumar.jpg',1),
(6,'SM-F-006','Divya Raj','1998-07-04',26,'female','5.4','54','Fair','O-','never_married','Tirunelveli','Tamil Nadu','India','Hindu','Nadar','Gramani','','Mirugasirisham','Midunam','No','B.Com CA Final','CA Articleship','PWC India','8-10 Lakhs','Chennai','Raj Selvan','Business','Vasantha','Nurse','1 Brother','Nuclear','Upper Middle Class','Tirunelveli','Pursuing CA and working with a top firm. I am ambitious, family-oriented and love Carnatic music. Looking for an educated and ambitious life partner.','Carnatic Music, Reading Finance Books, Cooking, Travel',25,33,'CA / Post Graduate','Finance / Any','Chennai / Tamil Nadu','Nadar / Any','divya_raj.jpg',0),
(7,'SM-F-007','Saranya Mohan','1997-04-18',27,'female','5.5','57','Wheatish','A-','never_married','Salem','Tamil Nadu','India','Hindu','Mudaliar','Arcot Mudaliar','Vishwamitra','Poosam','Kadagam','No','MCA','Software Developer','Wipro','7-9 Lakhs','Bangalore','Mohan Raj','Businessman','Sumathi','Teacher','1 Sister','Nuclear','Middle Class','Salem','I am an IT professional who loves technology and Kolam art. I am fun-loving, caring and family-oriented. Looking for a software professional or any working professional.','Kolam Art, Cooking, Cycling, Watching Movies',25,33,'Graduate / Post Graduate','IT / Any Profession','Bangalore / Chennai / Tamil Nadu','Mudaliar / Any','saranya_mohan.jpg',0),
(8,'SM-F-008','Nithya Krishna','2001-09-25',23,'female','5.3','50','Very Fair','B+','never_married','Chennai','Tamil Nadu','India','Hindu','Brahmin - Iyer','Vadama','Atreya','Swathi','Thulam','No','B.Tech Information Technology','Junior Developer','Infosys','4-5 Lakhs','Chennai','Krishna Murthy','Software Engineer','Saraswathi','Homemaker','No Siblings','Nuclear','Upper Middle Class','Kumbakonam','I am a fresher software engineer who loves coding and classical dance. I am simple, honest and value traditions. Looking for a well-educated partner from a good Brahmin family.','Classical Dance, Reading, Swimming, Photography',23,30,'Post Graduate / B.Tech','IT / Any','Chennai','Brahmin','nithya_krishna.jpg',0),
(9,'SM-F-009','Pooja Venkat','1995-12-10',29,'female','5.7','65','Wheatish','O+','never_married','Vellore','Tamil Nadu','India','Hindu','Chettiar','Nattukotai','','Rohini','Rishabam','No','MBA HR','HR Manager','HCL Technologies','12-15 Lakhs','Chennai','Venkat Raman','Businessman','Padmavathi','Homemaker','2 Brothers','Joint','Rich','Vellore','I am an HR Manager with 5 years experience. I am a people person, love travel and Carnatic music. Looking for a well-settled and understanding life partner.','Carnatic Music, Travel, Yoga, Reading',28,36,'Post Graduate','Any Profession','Chennai / Any Metro','Any Community','pooja_venkat.jpg',1),
(10,'SM-F-010','Lavanya Ram','1999-06-03',25,'female','5.4','53','Fair','A+','never_married','Madurai','Tamil Nadu','India','Hindu','Thevar','Maravar','','Thiruvaathirai','Midunam','No','B.E Civil Engineering','Site Engineer','L&T Construction','6-8 Lakhs','Chennai','Ram Kumar','Government Employee','Selvi','Teacher','1 Brother','Nuclear','Middle Class','Madurai','I am a civil engineer working on infrastructure projects. I love cooking, gardening and spending time with family. Looking for a hardworking and honest life partner.','Cooking, Gardening, Reading, Photography',24,32,'Graduate and above','Engineer / Any','Chennai / Tamil Nadu / Madurai','Thevar / Any','lavanya_ram.jpg',0),
(11,'SM-M-001','Arjun Suresh','1995-08-20',29,'male','5.9','72','Wheatish','B+','never_married','Coimbatore','Tamil Nadu','India','Hindu','Gounder','Kongu','Kashyapa','Karthikai','Mesham','No','MBBS MD General Medicine','Doctor','Apollo Hospitals','18-22 Lakhs','Coimbatore','Suresh Murugan','Retired Government','Selvakumari','Homemaker','1 Sister','Joint','Upper Middle Class','Coimbatore','I am a doctor by profession and a simple person at heart. I love travelling, reading and cricket. I am looking for a compassionate, educated and family-oriented life partner.','Reading, Travel, Cricket, Cooking',23,28,'Graduate and above','Any Profession','Tamil Nadu','Any Community','arjun_suresh.jpg',1),
(12,'SM-M-002','Karthik Murugan','1993-11-15',31,'male','5.10','78','Wheatish','O+','never_married','Chennai','Tamil Nadu','India','Hindu','Mudaliar','Arcot','Bharadwaja','Mirugasirisham','Midunam','No','B.Tech IT - MS USA','Software Engineer','Microsoft','35+ Lakhs','USA','Murugan Raj','Businessman','Kamala','Homemaker','1 Brother','Nuclear','Upper Middle Class','Vellore','I am an NRI software engineer working at Microsoft in Seattle. I am family-oriented and value Tamil traditions. Looking for an educated, loving and family-oriented life partner.','Photography, Cooking, Travel, Cricket',25,30,'Graduate and above','Any Profession','USA / India','Any Community','karthik_murugan.jpg',1),
(13,'SM-M-003','Surya Raj','1994-03-28',30,'male','6.0','80','Wheatish','A+','never_married','Trichy','Tamil Nadu','India','Hindu','Brahmin - Iyer','Madhwa','Vatsa','Uthiram','Kanni','No','M.Tech Mechanical','Senior Engineer','BHEL','14-18 Lakhs','Trichy','Raj Kumar','Retired Engineer','Meena','Teacher','1 Brother, 1 Sister','Joint','Middle Class','Trichy','I am a government sector engineer with a stable career. I love cooking, music and travel. I am looking for a simple, educated and family-oriented life partner from Tamil Nadu.','Cooking, Carnatic Music, Travel, Reading',24,29,'Graduate and above','Government / Private','Trichy / Tamil Nadu','Brahmin preferred','surya_raj.jpg',0),
(14,'SM-M-004','Vignesh Kumar','1996-07-11',28,'male','5.8','70','Fair','B-','never_married','Chennai','Tamil Nadu','India','Hindu','Nadar','','','Visaagam','Thulam','No','B.E Computer Science','Software Engineer','Cognizant','10-12 Lakhs','Chennai','Kumar Pillai','Teacher','Rani','Nurse','1 Sister','Nuclear','Middle Class','Thoothukudi','I am a software engineer who loves badminton and cooking. I am fun-loving, honest and caring. Looking for an educated and working partner who loves family values.','Badminton, Cooking, Movies, Travel',24,30,'Graduate and above','IT / Any','Chennai / Tamil Nadu','Any Community','vignesh_kumar.jpg',0),
(15,'SM-M-005','Arun Prakash','1992-05-05',32,'male','5.11','82','Wheatish','O-','never_married','Madurai','Tamil Nadu','India','Hindu','Pillai - Vellalar','','Agasthiya','Poosam','Kadagam','No','MBA Finance','Finance Manager','HDFC Bank','20-25 Lakhs','Chennai','Prakash Rao','Businessman','Geetha','Homemaker','2 Brothers','Nuclear','Rich','Madurai','I am a senior finance manager with 8 years experience. I love photography, travel and reading. I value family traditions and am looking for an educated, fun-loving life partner.','Photography, Travel, Reading, Chess',25,30,'Graduate and above','Finance / Any','Chennai / Any Metro','Any Community','arun_prakash.jpg',1),
(16,'SM-M-006','Sathish Babu','1997-02-14',27,'male','5.8','68','Dark','A-','never_married','Salem','Tamil Nadu','India','Hindu','Chettiar','Nattukotai','','Ayilyam','Kadagam','No','B.E Electronics','Hardware Engineer','Samsung India','8-10 Lakhs','Bangalore','Babu Raj','Government Employee','Selvi','Teacher','1 Sister','Nuclear','Middle Class','Salem','I am an electronics engineer who loves robotics and cricket. I am hardworking, honest and family-oriented. Looking for an educated and caring life partner.','Cricket, Robotics, Reading, Cooking',23,28,'Graduate and above','Engineer / Any','Bangalore / Tamil Nadu','Any Community','sathish_babu.jpg',0),
(17,'SM-M-007','Rajesh Mohan','1991-10-20',33,'male','5.9','76','Wheatish','B+','never_married','Chennai','Tamil Nadu','India','Hindu','Brahmin - Iyengar','Vadagalai','Atreya','Swathi','Thulam','No','CA CPA USA','Senior Chartered Accountant','EY India','28-35 Lakhs','Chennai','Mohan Rao','Retired CA','Padma','Homemaker','1 Brother','Nuclear','Upper Middle Class','Kumbakonam','I am a CA with international certification. I love Carnatic music and travel. I am looking for an educated, cultured and family-oriented life partner who appreciates music.','Carnatic Music, Travel, Chess, Reading',26,32,'Post Graduate / CA','Finance / Any','Chennai','Brahmin preferred','rajesh_mohan.jpg',1),
(18,'SM-M-008','Dinesh Rajan','1998-04-07',26,'male','5.7','65','Fair','O+','never_married','Tirunelveli','Tamil Nadu','India','Hindu','Thevar','Maravar','','Kettai','Viruchigam','No','B.Tech Automobile','Automobile Engineer','Hyundai','6-8 Lakhs','Chennai','Rajan Vel','Farmer','Amutha','Teacher','2 Sisters','Joint','Middle Class','Tirunelveli','I am a young automobile engineer with passion for cars and bikes. I am simple, honest and deeply rooted in Tamil culture. Looking for a caring and understanding life partner.','Cars, Bikes, Travel, Cooking',22,28,'Graduate and above','Any Profession','Chennai / Tamil Nadu','Thevar / Any','dinesh_rajan.jpg',0),
(19,'SM-M-009','Muthu Vel','1994-09-18',30,'male','5.8','73','Wheatish','A+','never_married','Tiruppur','Tamil Nadu','India','Hindu','Gounder','Kongu','Vishwamitra','Hastham','Kanni','No','B.E Textile Technology','Textile Business Owner','Own Business','25-30 Lakhs','Tiruppur','Vel Murugan','Textile Businessman','Muthulakshmi','Homemaker','1 Brother','Joint','Rich','Tiruppur','I am a successful textile business owner from Tiruppur. I am family-oriented, grounded and love Tamil culture. Looking for an educated and caring life partner.','Business Management, Travel, Cricket, Cooking',24,29,'Graduate and above','Any Profession','Tiruppur / Coimbatore / Tamil Nadu','Gounder preferred','muthu_vel.jpg',0),
(20,'SM-M-010','Selvam Kumar','1996-01-25',28,'male','5.10','74','Wheatish','B+','never_married','Madurai','Tamil Nadu','India','Hindu','Brahmin - Iyer','Vadama','Kashyapa','Rohini','Rishabam','No','MBBS','Medical Officer','Government Hospital','10-14 Lakhs','Madurai','Kumar Swamy','Retired Doctor','Saraswathi','Teacher','1 Brother','Nuclear','Upper Middle Class','Rameswaram','I am a government medical officer passionate about serving rural communities. I love Carnatic music and cycling. Looking for a compassionate, educated and family-oriented life partner.','Carnatic Music, Cycling, Reading, Social Service',24,30,'Graduate and above','Any Profession','Madurai / Tamil Nadu','Brahmin','selvam_kumar.jpg',1);

INSERT INTO interests (sender_id, receiver_id, status, message) VALUES
(11, 1, 'pending', 'I found your profile very matching. Would love to connect.'),
(12, 2, 'accepted', 'Your profile is very impressive. Hope we can connect.'),
(13, 3, 'pending', 'We seem to have a lot in common. Would love to know more.'),
(15, 5, 'accepted', 'Your achievements are very inspiring. Would like to connect.');

SELECT 'Database setup complete! 20 profiles loaded.' AS Status;

-- =============================================
-- NEW TABLES: Chat, Daily Matches, Profile Strength
-- =============================================

-- IN-APP CHAT MESSAGES
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- DAILY MATCH SUGGESTIONS (track which profiles shown per day)
CREATE TABLE IF NOT EXISTS daily_matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  matched_user_id INT NOT NULL,
  match_score INT DEFAULT 0,
  suggested_date DATE DEFAULT (CURDATE()),
  is_viewed BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (matched_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('interest_received','interest_accepted','new_message','daily_match','profile_view') NOT NULL,
  message VARCHAR(255) NOT NULL,
  from_user_id INT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
